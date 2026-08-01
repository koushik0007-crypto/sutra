import axios from "axios";
import { db } from "./db";

const NSE_BASE = "https://www.nseindia.com";
const NSE_API = "https://www.nseindia.com/api";

// Session cookies for NSE
let nseCookies: string = "";
let lastCookieRefresh: number = 0;

async function refreshNseCookies(): Promise<string> {
  try {
    const response = await axios.get(NSE_BASE, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
      },
      timeout: 10000,
    });

    const cookies = response.headers["set-cookie"];
    if (cookies && cookies.length > 0) {
      nseCookies = cookies.map((c: string) => c.split(";")[0]).join("; ");
      lastCookieRefresh = Date.now();
    }
    return nseCookies;
  } catch (error) {
    console.error("Failed to refresh NSE cookies:", error);
    return nseCookies;
  }
}

async function nseRequest(endpoint: string, retries = 3): Promise<any> {
  // Refresh cookies if older than 5 minutes
  if (Date.now() - lastCookieRefresh > 5 * 60 * 1000) {
    await refreshNseCookies();
  }

  for (let i = 0; i < retries; i++) {
    try {
      const response = await axios.get(`${NSE_API}${endpoint}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept": "application/json, text/plain, */*",
          "Accept-Language": "en-US,en;q=0.9",
          "Referer": `${NSE_BASE}/`,
          "Cookie": nseCookies,
        },
        timeout: 15000,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        await refreshNseCookies();
      }
      if (i === retries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
}

// Yahoo Finance fallback
async function yahooFinanceQuote(symbol: string): Promise<any> {
  try {
    const yahooSymbol = `${symbol}.NS`;
    const response = await axios.get(
      `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}`,
      {
        params: {
          interval: "1d",
          range: "1d",
          includeAdjustedClose: true,
        },
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        timeout: 10000,
      }
    );

    const result = response.data.chart.result?.[0];
    if (!result) return null;

    const meta = result.meta;
    const quote = result.indicators.quote?.[0];

    return {
      symbol,
      price: meta.regularMarketPrice || meta.previousClose,
      change: (meta.regularMarketPrice || 0) - (meta.previousClose || 0),
      changePercent: meta.regularMarketPrice && meta.previousClose
        ? ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100
        : 0,
      volume: meta.regularMarketVolume || 0,
      high: meta.regularMarketDayHigh || meta.regularMarketPrice,
      low: meta.regularMarketDayLow || meta.regularMarketPrice,
      open: meta.regularMarketOpen || meta.regularMarketPrice,
      prevClose: meta.previousClose || meta.regularMarketPrice,
      isDelayed: true,
      source: "yahoo",
    };
  } catch (error) {
    console.error("Yahoo Finance error:", error);
    return null;
  }
}

export async function getStockQuote(symbol: string): Promise<any> {
  // Check cache first
  const cached = await db.priceCache.findUnique({
    where: { symbol },
  });

  if (cached && cached.expiresAt > new Date()) {
    return cached.data;
  }

  let data = null;

  // Try NSE first
  try {
    const nseData = await nseRequest(`/quote-equity?symbol=${encodeURIComponent(symbol)}`);
    if (nseData && nseData.priceInfo) {
      data = {
        symbol,
        price: nseData.priceInfo.lastPrice,
        change: nseData.priceInfo.change,
        changePercent: nseData.priceInfo.pChange,
        volume: nseData.priceInfo.totalTradedVolume,
        high: nseData.priceInfo.intraDayHighLow?.max,
        low: nseData.priceInfo.intraDayHighLow?.min,
        open: nseData.priceInfo.open,
        prevClose: nseData.priceInfo.previousClose,
        isDelayed: true,
        source: "nse",
      };
    }
  } catch (error) {
    console.log(`NSE failed for ${symbol}, trying Yahoo Finance...`);
  }

  // Fallback to Yahoo Finance
  if (!data) {
    data = await yahooFinanceQuote(symbol);
  }

  if (data) {
    // Cache for 30 seconds
    await db.priceCache.upsert({
      where: { symbol },
      update: {
        data,
        cachedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 1000),
      },
      create: {
        symbol,
        data,
        expiresAt: new Date(Date.now() + 30 * 1000),
      },
    });
  }

  return data;
}

export async function getMultipleQuotes(symbols: string[]): Promise<any[]> {
  const results = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        return await getStockQuote(symbol);
      } catch (error) {
        console.error(`Failed to get quote for ${symbol}:`, error);
        return null;
      }
    })
  );
  return results.filter(Boolean);
}

export async function searchCompanies(query: string): Promise<any[]> {
  if (!query || query.length < 2) return [];

  const companies = await db.company.findMany({
    where: {
      OR: [
        { symbol: { startsWith: query.toUpperCase() } },
        { name: { contains: query, mode: "insensitive" } },
      ],
      isActive: true,
    },
    take: 8,
    orderBy: [
      { symbol: "asc" },
    ],
  });

  return companies;
}

export async function getHistoricalData(symbol: string, days: number = 30): Promise<number[]> {
  try {
    const response = await axios.get(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.NS`,
      {
        params: {
          interval: "1d",
          range: `${days}d`,
        },
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        timeout: 10000,
      }
    );

    const result = response.data.chart.result?.[0];
    if (!result) return [];

    const closes = result.indicators.quote?.[0]?.close || [];
    return closes.filter((c: number | null) => c !== null) as number[];
  } catch (error) {
    console.error("Historical data error:", error);
    return [];
  }
}

export async function getNseAnnouncements(symbol?: string): Promise<any[]> {
  try {
    const endpoint = symbol
      ? `/corporate-announcements?index=equities&symbol=${encodeURIComponent(symbol)}`
      : `/corporate-announcements?index=equities`;

    const data = await nseRequest(endpoint);
    return data || [];
  } catch (error) {
    console.error("NSE announcements error:", error);
    return [];
  }
}
