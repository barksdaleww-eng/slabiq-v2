import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fmt$(n: number, compact = false): string {
  if (compact && n >= 1000) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(n);
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
}

export function fmtDate(iso: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso));
  } catch { return ""; }
}

export function fmtPct(n: number): string {
  const abs = Math.abs(n).toFixed(1);
  return (n > 0 ? "+" : n < 0 ? "-" : "") + abs + "%";
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const SPORT_COLORS: Record<string, string> = {
  NFL: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  NBA: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  MLB: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  NHL: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  WNBA: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Soccer: "bg-green-500/15 text-green-400 border-green-500/30",
};

export const SPORT_EMOJI: Record<string, string> = {
  NFL: "🏈", NBA: "🏀", MLB: "⚾", NHL: "🏒", WNBA: "🏀", Soccer: "⚽",
};

export const HOT_COLD_CONFIG = {
  hot:     { label: "🔥 Hot",     color: "text-orange-400 bg-orange-500/15 border-orange-500/30" },
  warm:    { label: "📈 Warm",    color: "text-amber-400 bg-amber-500/15 border-amber-500/30" },
  neutral: { label: "➡️ Neutral", color: "text-slate-400 bg-white/8 border-white/15" },
  cold:    { label: "📉 Cold",    color: "text-blue-400 bg-blue-500/15 border-blue-500/30" },
  icy:     { label: "❄️ Icy",     color: "text-slate-300 bg-slate-500/15 border-slate-500/30" },
};

export const IMPACT_CONFIG = {
  "strong-buy":  { label: "🔥 Strong Buy",  color: "text-orange-400 bg-orange-500/10 border-orange-500/25" },
  "buy":         { label: "📈 Buy",         color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25" },
  "hold":        { label: "➡️ Hold",        color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/25" },
  "sell":        { label: "📉 Sell",        color: "text-red-400 bg-red-500/10 border-red-500/25" },
  "strong-sell": { label: "❄️ Strong Sell", color: "text-blue-300 bg-blue-500/10 border-blue-500/25" },
};
