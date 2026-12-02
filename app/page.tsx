import { getAppState } from "@/lib/store";
import AppShell from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default function Page() {
  const initial = getAppState();
  return <AppShell initial={initial} />;
}
