import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface PlayerIntel {
  player: string;
  sport: string;
  team: string;
  status: "active" | "injured" | "retired" | "unknown";
  hotCold: "hot" | "warm" | "neutral" | "cold" | "icy";
  hotColdReason: string;
  newsSummary: string;
  cardImpact: "strong-buy" | "buy" | "hold" | "sell" | "strong-sell";
  cardImpactReason: string;
  highlights: string[];
  updatedAt: string;
}

export async function getPlayerIntel(player: string): Promise<PlayerIntel> {
  const now = new Date().toISOString();

  try {
    const resp = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 900,
      tools: [{ type: "web_search_20250305" as any, name: "web_search", max_uses: 3 }],
      messages: [{
        role: "user",
        content: `Research sports card collector intelligence for "${player}". Find current news, stats, injury status, and how recent events affect their card values.

Return ONLY valid JSON (no markdown):
{
  "player": "${player}",
  "sport": "NFL|NBA|MLB|NHL|WNBA|Soccer",
  "team": "<current team>",
  "status": "active|injured|retired|unknown",
  "hotCold": "hot|warm|neutral|cold|icy",
  "hotColdReason": "<one sentence>",
  "newsSummary": "<2 sentences of key recent news>",
  "cardImpact": "strong-buy|buy|hold|sell|strong-sell",
  "cardImpactReason": "<1 sentence on card value impact>",
  "highlights": ["<stat/fact 1>", "<stat/fact 2>", "<stat/fact 3>"],
  "updatedAt": "${now}"
}

hotCold: hot=major positive event this week, warm=positive trend, neutral=nothing notable, cold=declining, icy=retired/injured/controversy`,
      }],
    });

    let text = "";
    for (const block of resp.content) {
      if (block.type === "text") { text = block.text; break; }
    }
    text = text.replace(/```json\n?|```\n?/g, "").trim();
    return JSON.parse(text);
  } catch {
    return {
      player, sport: "Unknown", team: "Unknown", status: "unknown",
      hotCold: "neutral", hotColdReason: "Could not fetch player data",
      newsSummary: "Player data unavailable. eBay market data shown below.",
      cardImpact: "hold", cardImpactReason: "Insufficient data.",
      highlights: [], updatedAt: now,
    };
  }
}

export interface PredictionResult {
  currentValue: number;
  confidence: "High" | "Medium" | "Low";
  trend: "Bullish" | "Neutral" | "Bearish";
  recommendation: "Buy" | "Hold" | "Sell";
  oneYear: { low: number; mid: number; high: number };
  fiveYear: { low: number; mid: number; high: number };
  tenYear: { low: number; mid: number; high: number };
  lifetime: { low: number; mid: number; high: number };
  reasoning: string;
  bullCase: string;
  bearCase: string;
  sources: string[];
}

export async function getPrediction(
  player: string,
  grade: string,
  brand: string,
  avgSold: number
): Promise<PredictionResult> {
  const now = new Date().toISOString();

  try {
    const resp = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      tools: [{ type: "web_search_20250305" as any, name: "web_search", max_uses: 4 }],
      messages: [{
        role: "user",
        content: `You are a sports card investment analyst. Predict value for:
Player: ${player}
Brand: ${brand}
Grade: ${grade}
Current eBay avg: ${avgSold > 0 ? `$${avgSold.toFixed(0)}` : "unknown"}

Search for: player news, stats, injury status, career trajectory, PSA pop, hobby market trends.

Return ONLY valid JSON:
{
  "currentValue": <integer, use eBay avg if available>,
  "confidence": "High|Medium|Low",
  "trend": "Bullish|Neutral|Bearish",
  "recommendation": "Buy|Hold|Sell",
  "oneYear": { "low": <int>, "mid": <int>, "high": <int> },
  "fiveYear": { "low": <int>, "mid": <int>, "high": <int> },
  "tenYear": { "low": <int>, "mid": <int>, "high": <int> },
  "lifetime": { "low": <int>, "mid": <int>, "high": <int> },
  "reasoning": "<3-4 sentences explaining the prediction>",
  "bullCase": "<best scenario in 1-2 sentences>",
  "bearCase": "<worst scenario in 1-2 sentences>",
  "sources": ["<source 1>", "<source 2>"]
}`,
      }],
    });

    let text = "";
    for (const block of resp.content) {
      if (block.type === "text") { text = block.text; break; }
    }
    text = text.replace(/```json\n?|```\n?/g, "").trim();
    return JSON.parse(text);
  } catch (e: any) {
    throw new Error(e.message || "Prediction failed");
  }
}
