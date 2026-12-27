import { DashboardClient } from "@/components/DashboardClient";
import { requirePageUser } from "@/lib/server-user";

export default async function DashboardPage() {
  const user = await requirePageUser();
  return <DashboardClient user={user} />;
}
