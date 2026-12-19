import { redis } from "@/lib/redis";
import { ingestAppMetrics } from "@/lib/app-metrics.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request) {
  return ingestAppMetrics(request, { redis, env: process.env });
}
