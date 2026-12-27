import { jsonOk } from "@/lib/api-utils";
import { revokeCurrentSession } from "@/lib/auth";

export async function POST() {
  await revokeCurrentSession();
  return jsonOk({ loggedOut: true });
}
