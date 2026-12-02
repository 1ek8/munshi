export type PersonType = "customer" | "supplier" | "staff";

export type Person = {
  id: string;
  name: string;
  phone: string;
  aliases: string[];
  type: PersonType;
};

export type CommitmentKind = "task" | "event" | "payment";
export type CommitmentStatus = "open" | "done" | "late";
export type CommitmentSource = "voice" | "stock" | "manual";

export type Commitment = {
  id: string;
  personId?: string;
  personName: string;
  item: string;
  qty?: number;
  unit?: string;
  amount?: number;
  kind: CommitmentKind;
  dueAt?: string;
  status: CommitmentStatus;
  source: CommitmentSource;
  note?: string;
  createdAt: string;
  closedAt?: string;
  googleTaskId?: string;
  googleEventId?: string;
  groupId?: string;
  confidence?: number;
};

export type StockItem = {
  sku: string;
  name: string;
  qty: number;
  unit: string;
  reorderPoint: number;
  supplier: string;
  supplierPhone: string;
};

export type Message = {
  id: string;
  to: string;
  phone?: string;
  body: string;
  at: string;
  direction: "out" | "in";
  channel: "whatsapp" | "system";
  commitmentId?: string;
};

export type DB = {
  people: Person[];
  commitments: Commitment[];
  stock: StockItem[];
  messages: Message[];
};

export type ParsedIntent =
  | "task"
  | "event"
  | "payment"
  | "query"
  | "close"
  | "unknown";

export type Parsed = {
  intent: ParsedIntent;
  kind: CommitmentKind;
  personName?: string;
  personId?: string;
  item?: string;
  qty?: number;
  unit?: string;
  amount?: number;
  dueAt?: string;
  confidence: number;
  missing: string[];
  raw: string;
  note?: string;
};

export type GoogleStatus = {
  configured: boolean;
  connected: boolean;
  email?: string;
};

export type KeyStatus = {
  google: boolean;
  wispr: boolean;
  llm: boolean;
  whatsapp: boolean;
  demo: boolean;
};

export type AppState = DB & {
  google: GoogleStatus;
  keys: KeyStatus;
};
