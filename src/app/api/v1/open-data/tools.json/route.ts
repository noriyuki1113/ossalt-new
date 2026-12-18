import { json, openDataTools } from "@/lib/agent-data";

export const dynamic = "force-static";

export function GET() {
  return json(openDataTools());
}
