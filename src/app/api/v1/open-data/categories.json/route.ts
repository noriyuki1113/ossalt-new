import { json, openDataCategories } from "@/lib/agent-data";

export const dynamic = "force-static";

export function GET() {
  return json(openDataCategories());
}
