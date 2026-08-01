export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
}

export interface Company {
  id: string;
  symbol: string;
  name: string;
  sector: string | null;
  industry: string | null;
  marketCap: bigint | null;
  pe: number | null;
  debtToEquity: number | null;
  revenueGrowth: number | null;
  marginTrend: number | null;
  promoterHolding: number | null;
  promoterChange: number | null;
}

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  high?: number;
  low?: number;
  open?: number;
  prevClose?: number;
  isDelayed: boolean;
  source: string;
}

export interface WatchlistItem {
  id: string;
  alertEnabled: boolean;
  alertPrice: number | null;
  alertType: string | null;
  company: Company & Partial<StockQuote>;
}

export interface Filing {
  id: string;
  type: string;
  period: string | null;
  filingDate: string;
  sourceUrl: string | null;
  aiSummary: string | null;
  toneScore: number | null;
  company: Company;
  flags: Flag[];
}

export interface Flag {
  id: string;
  flagType: string;
  title: string;
  description: string;
  citation: string;
  confidence: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string | null;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  isFiling: boolean;
  sentiment: number | null;
  company: Company | null;
}

export interface ScreenerFilters {
  debtMax: number;
  marginMin: number;
  promoterMin: number;
  promoterMax: number;
  revenueMin: number;
  toneMin: number;
  sectors: string[];
  positiveTone: boolean;
}
