import { redis } from "@/lib/redis";
import { reportAppMetrics } from "@/lib/app-metrics.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request) {
  return reportAppMetrics(request, { redis, env: process.env });
}
