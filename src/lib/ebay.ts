/**
 * eBay Finding API
 * https://developer.ebay.com/devzone/finding/concepts/findingapiguide.html
 */

const ENDPOINT = "https://svcs.ebay.com/services/search/FindingService/v1";
const APP_ID = process.env.EBAY_APP_ID ?? "";

export interface EbayItem {
  itemId: string;
  title: string;
  price: number;
  imageUrl: string;
  url: string;
  date: string;
  condition: string;
  isAuction: boolean;
  seller: string;
}

export interface MarketStats {
  avgSold30d: number;
  avgSold90d: number;
  highSold: number;
  lowSold: number;
  totalSold: number;
  trend: "up" | "down" | "flat";
  trendPct: number;
}

export interface MarketData {
  sold: EbayItem[];
  active: EbayItem[];
  stats: MarketStats;
  keywords: string;
  error?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function safeFloat(v: any): number {
  const n = parseFloat(String(v ?? "0"));
  return isNaN(n) ? 0 : n;
}

function parseItems(data: any, opKey: string): EbayItem[] {
  try {
    const resp = data[opKey]?.[0];
    if (!resp) return [];
    const ack = resp.ack?.[0];
    if (ack !== "Success" && ack !== "Warning") return [];
    const items: any[] = resp.searchResult?.[0]?.item ?? [];
    return items.map((it) => ({
      itemId: it.itemId?.[0] ?? "",
      title: it.title?.[0] ?? "",
      price: safeFloat(
        it.sellingStatus?.[0]?.convertedCurrentPrice?.[0]?.__value__ ??
        it.sellingStatus?.[0]?.currentPrice?.[0]?.__value__
      ),
      imageUrl: (it.galleryURL?.[0] ?? "").replace("s-l140", "s-l400"),
      url: it.viewItemURL?.[0] ?? "",
      date: it.listingInfo?.[0]?.endTime?.[0] ?? it.listingInfo?.[0]?.startTime?.[0] ?? "",
      condition: it.condition?.[0]?.conditionDisplayName?.[0] ?? "",
      isAuction: it.listingInfo?.[0]?.listingType?.[0] === "Auction",
      seller: it.sellerInfo?.[0]?.sellerUserName?.[0] ?? "",
    }));
  } catch {
    return [];
  }
}

async function ebayGet(operation: string, extra: Record<string, string>): Promise<any> {
  if (!APP_ID) throw new Error("EBAY_APP_ID not set");
  const url = new URL(ENDPOINT);
  url.searchParams.set("OPERATION-NAME", operation);
  url.searchParams.set("SERVICE-VERSION", "1.13.0");
  url.searchParams.set("SECURITY-APPNAME", APP_ID);
  url.searchParams.set("RESPONSE-DATA-FORMAT", "JSON");
  url.searchParams.set("REST-PAYLOAD", "");
  for (const [k, v] of Object.entries(extra)) url.searchParams.set(k, v);

  const res = await fetch(url.toString(), {
    next: { revalidate: 600 }, // 10-min cache
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`eBay ${res.status}`);
  return res.json();
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Cards category on eBay = 212 */
const CARD_CATEGORY = "212";

export async function getSoldListings(keywords: string, limit = 30): Promise<EbayItem[]> {
  const data = await ebayGet("findCompletedItems", {
    keywords,
    "categoryId": CARD_CATEGORY,
    "itemFilter(0).name": "SoldItemsOnly",
    "itemFilter(0).value": "true",
    "itemFilter(1).name": "ListingType",
    "itemFilter(1).value(0)": "Auction",
    "itemFilter(1).value(1)": "AuctionWithBIN",
    "itemFilter(1).value(2)": "FixedPrice",
    "sortOrder": "EndTimeSoonest",
    "paginationInput.entriesPerPage": String(Math.min(limit, 100)),
    "outputSelector(0)": "SellerInfo",
    "outputSelector(1)": "GalleryInfo",
  });
  return parseItems(data, "findCompletedItemsResponse");
}

export async function getActiveListings(keywords: string, limit = 20): Promise<EbayItem[]> {
  const data = await ebayGet("findItemsAdvanced", {
    keywords,
    "categoryId": CARD_CATEGORY,
    "itemFilter(0).name": "ListingType",
    "itemFilter(0).value(0)": "FixedPrice",
    "itemFilter(0).value(1)": "AuctionWithBIN",
    "sortOrder": "PricePlusShippingLowest",
    "paginationInput.entriesPerPage": String(Math.min(limit, 100)),
    "outputSelector(0)": "SellerInfo",
    "outputSelector(1)": "GalleryInfo",
  });
  return parseItems(data, "findItemsAdvancedResponse");
}

export function calcStats(sold: EbayItem[]): MarketStats {
  const prices = sold.map((s) => s.price).filter((p) => p > 0);
  if (!prices.length) {
    return { avgSold30d: 0, avgSold90d: 0, highSold: 0, lowSold: 0, totalSold: 0, trend: "flat", trendPct: 0 };
  }
  const now = Date.now();
  const ago30 = now - 30 * 86400_000;
  const ago60 = now - 60 * 86400_000;

  const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const p30 = sold.filter((s) => new Date(s.date).getTime() > ago30).map((s) => s.price).filter(Boolean);
  const p60 = sold.filter((s) => { const t = new Date(s.date).getTime(); return t > ago60 && t <= ago30; }).map((s) => s.price).filter(Boolean);

  const avg30 = avg(p30);
  const avgPrev = avg(p60);
  const trendPct = avgPrev > 0 && avg30 > 0 ? ((avg30 - avgPrev) / avgPrev) * 100 : 0;

  return {
    avgSold30d: avg30,
    avgSold90d: avg(prices),
    highSold: Math.max(...prices),
    lowSold: Math.min(...prices),
    totalSold: sold.length,
    trend: trendPct > 2 ? "up" : trendPct < -2 ? "down" : "flat",
    trendPct,
  };
}

export async function fetchMarketData(player: string, extra = ""): Promise<MarketData> {
  const kw = extra ? `${player} ${extra} card` : `${player} card`;

  const [soldResult, activeResult] = await Promise.allSettled([
    getSoldListings(kw, 50),
    getActiveListings(kw, 20),
  ]);

  const sold = soldResult.status === "fulfilled" ? soldResult.value : [];
  const active = activeResult.status === "fulfilled" ? activeResult.value : [];
  const error = soldResult.status === "rejected" ? String(soldResult.reason) : undefined;

  return { sold: sold.slice(0, 25), active, stats: calcStats(sold), keywords: kw, error };
}
