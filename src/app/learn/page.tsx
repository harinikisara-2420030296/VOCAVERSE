import { Suspense } from "react";
import { LearnHubClient } from "@/components/LearnHubClient";
import { requirePageUser } from "@/lib/server-user";

export default async function LearnPage() {
  const user = await requirePageUser();
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading lesson hub...</div>}>
      <LearnHubClient user={user} />
    </Suspense>
  );
}
