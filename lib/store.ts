import fs from "node:fs";
import path from "node:path";
import { seedDb } from "./seed";
import type {
  AppState,
  Commitment,
  DB,
  Message,
  Person,
  StockItem,
} from "./types";
import { getGoogleStatus } from "./google";
import { getKeyStatus } from "./keys";
import { humanDue, istDateAt } from "./dates";

function resolveDataDir(): string {
  const configured = process.env.DATA_DIR;
  if (!configured) return path.join(process.cwd(), "data");
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

export const DATA_DIR = resolveDataDir();
export const DB_PATH = path.join(DATA_DIR, "db.json");

function writeDb(db: DB) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

export function readDb(): DB {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    writeDb(seedDb());
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8")) as DB;
}

export function getAppState(): AppState {
  return {
    ...readDb(),
    google: getGoogleStatus(),
    keys: getKeyStatus(),
  };
}

export function createCommitment(
  input: Omit<Commitment, "id" | "createdAt" | "status"> & {
    status?: Commitment["status"];
  },
): Commitment {
  const db = readDb();
  const commitment: Commitment = {
    ...input,
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    status: input.status ?? "open",
    createdAt: new Date().toISOString(),
  };
  db.commitments.unshift(commitment);
  writeDb(db);
  return commitment;
}

export function updateCommitment(
  id: string,
  patch: Partial<Commitment>,
): Commitment | null {
  const db = readDb();
  const index = db.commitments.findIndex((c) => c.id === id);
  if (index === -1) return null;
  db.commitments[index] = { ...db.commitments[index], ...patch };
  writeDb(db);
  return db.commitments[index];
}

export function closeCommitment(id: string): Commitment | null {
  return updateCommitment(id, {
    status: "done",
    closedAt: new Date().toISOString(),
  });
}

export function addMessage(
  input: Omit<Message, "id" | "at"> & { at?: string },
): Message {
  const db = readDb();
  const message: Message = {
    ...input,
    id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    at: input.at ?? new Date().toISOString(),
  };
  db.messages.push(message);
  writeDb(db);
  return message;
}

export function findPerson(db: DB, name?: string): Person | undefined {
  if (!name) return undefined;
  const needle = name.toLowerCase();
  return db.people.find((p) =>
    [p.name, ...p.aliases].some(
      (a) => a.toLowerCase() === needle || needle.includes(a.toLowerCase()),
    ),
  );
}

export function getStock(sku: string): StockItem | undefined {
  return readDb().stock.find((s) => s.sku === sku);
}

export function lowStock(): StockItem[] {
  return readDb().stock.filter((s) => s.qty <= s.reorderPoint);
}

export type StockPromiseResult = {
  restock: Commitment;
  promise: Commitment;
  supplier: string;
  customer: string;
};

export function createStockPromise(sku: string): StockPromiseResult | null {
  const db = readDb();
  const stock = db.stock.find((s) => s.sku === sku);
  if (!stock) return null;

  const supplier =
    db.people.find((p) => p.name === stock.supplier) ??
    db.people.find((p) => p.type === "supplier");
  const customer =
    db.people.find((p) => p.id === "p_sharma") ??
    db.people.find((p) => p.type === "customer");

  if (!supplier || !customer) return null;

  const groupId = `g_${Date.now()}`;
  const orderQty = Math.max(10, stock.reorderPoint * 2);
  const restock = createCommitment({
    personId: supplier.id,
    personName: supplier.name,
    item: `${stock.name} order`,
    qty: orderQty,
    unit: stock.unit,
    kind: "task",
    dueAt: istDateAt(2, 11, 0),
    source: "stock",
    groupId,
    note: `Stock low: ${stock.qty} ${stock.unit} left, reorder at ${stock.reorderPoint}`,
  });

  const promise = createCommitment({
    personId: customer.id,
    personName: customer.name,
    item: stock.name,
    qty: Math.min(2, stock.reorderPoint),
    unit: stock.unit,
    kind: "task",
    dueAt: istDateAt(3, 17, 0),
    source: "stock",
    groupId,
    note: "Customer promise created with restock",
  });

  addMessage({
    to: supplier.name,
    phone: supplier.phone,
    body: `${orderQty} ${stock.unit} ${stock.name} ka order — ${humanDue(
      restock.dueAt,
    )} tak.`,
    direction: "out",
    channel: "whatsapp",
    commitmentId: restock.id,
  });

  addMessage({
    to: customer.name,
    phone: customer.phone,
    body: `${customer.name}, aapka ${promise.qty} ${stock.unit} ${
      stock.name
    } ${humanDue(promise.dueAt)} tak aa jayega.`,
    direction: "out",
    channel: "whatsapp",
    commitmentId: promise.id,
  });

  return {
    restock,
    promise,
    supplier: supplier.name,
    customer: customer.name,
  };
}
