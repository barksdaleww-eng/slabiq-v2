import { NextRequest, NextResponse } from "next/server";
import { fetchMarketData } from "@/lib/ebay";
import { getPlayerIntel } from "@/lib/intel";

export const maxDuration = 45;

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ error: "Query too short" }, { status: 400 });

  // Run eBay + Claude in parallel
  const [marketResult, intelResult] = await Promise.allSettled([
    fetchMarketData(q),
    getPlayerIntel(q),
  ]);

  const market = marketResult.status === "fulfilled"
    ? marketResult.value
    : { sold: [], active: [], stats: { avgSold30d: 0, avgSold90d: 0, highSold: 0, lowSold: 0, totalSold: 0, trend: "flat" as const, trendPct: 0 }, keywords: q, error: String((marketResult as any).reason) };

  const intel = intelResult.status === "fulfilled"
    ? intelResult.value
    : { player: q, sport: "Unknown", team: "Unknown", status: "unknown" as const, hotCold: "neutral" as const, hotColdReason: "", newsSummary: "Player data unavailable.", cardImpact: "hold" as const, cardImpactReason: "", highlights: [], updatedAt: new Date().toISOString() };

  return NextResponse.json({ query: q, market, intel }, {
    headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" },
  });
}
