import { ExploreClient } from "@/components/ExploreClient";
import { requirePageUser } from "@/lib/server-user";

export default async function ExplorePage() {
  const user = await requirePageUser();
  return <ExploreClient user={user} />;
}
