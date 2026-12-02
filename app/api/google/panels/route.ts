import { NextResponse } from "next/server";
import { getGoogleStatus, listEvents, listTasks } from "@/lib/google";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = getGoogleStatus();
  if (!status.connected) {
    return NextResponse.json({
      connected: false,
      configured: status.configured,
      tasks: [],
      events: [],
    });
  }

  try {
    const [tasks, events] = await Promise.all([listTasks(), listEvents()]);
    return NextResponse.json({
      connected: true,
      configured: true,
      email: status.email,
      tasks,
      events,
    });
  } catch (error) {
    return NextResponse.json({
      connected: true,
      configured: true,
      email: status.email,
      tasks: [],
      events: [],
      error: error instanceof Error ? error.message : "Google sync failed",
    });
  }
}
