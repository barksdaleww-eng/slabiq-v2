import { NextRequest, NextResponse } from "next/server";
import { getPrediction } from "@/lib/intel";

export const maxDuration = 45;

export async function POST(req: NextRequest) {
  try {
    const { player, grade, brand, avgSold } = await req.json();
    if (!player?.trim()) return NextResponse.json({ error: "Player required" }, { status: 400 });

    const result = await getPrediction(
      player.trim(),
      grade || "PSA 10",
      brand || "Prizm",
      Number(avgSold) || 0
    );
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Prediction failed" }, { status: 500 });
  }
}
