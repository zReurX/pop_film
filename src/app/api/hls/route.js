import { hlsResponse } from "@/lib/hlsProxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  return hlsResponse(request);
}
