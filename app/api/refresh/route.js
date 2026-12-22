import { refreshAll } from "@/lib/apps";
import { readApps } from "@/lib/db";

export async function POST() {
  await refreshAll();
  return Response.json(await readApps());
}
