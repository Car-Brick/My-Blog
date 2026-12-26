import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(getCatalog(), { headers: { "Cache-Control": "no-store" } });
}
