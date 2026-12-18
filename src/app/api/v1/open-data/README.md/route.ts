import { markdown, openDataReadme } from "@/lib/agent-data";

export const dynamic = "force-static";

export function GET() {
  return markdown(openDataReadme());
}
