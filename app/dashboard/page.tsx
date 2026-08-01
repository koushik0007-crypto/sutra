"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { Sparkline } from "@/components/sparkline";
import { AnimatedNumber } from "@/components/animated-number";
import { useAuth } from "@/components/auth-provider";
import { useApi } from "@/hooks/use-api";
import { WatchlistItem, NewsItem, Filing } from "@/types";
import { formatPrice, formatPercent, formatDate, getToneColor, getToneLabel, daysUntil } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, Clock, Filter, FileText, TrendingUp, Bell, BellOff, Calendar } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "dashboard";

  const { data: watchlist, loading: wlLoading } = useApi<WatchlistItem[]>(
    () => fetch("/api/watchlist").then((r) => r.json()),
    { enabled: !!user }
  );

  const { data: news } = useApi<NewsItem[]>(
    () => fetch("/api/news?limit=10").then((r) => r.json()),
    { enabled: !!user }
  );

  const { data: filings } = useApi<Filing[]>(
    () => fetch("/api/filings?limit=10").then((r) => r.json()),
    { enabled: !!user }
  );

  if (!user) return null;

  return (
    <div className="flex h-screen bg-[#0A0B0D] text-slate-200 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-hidden relative">
          {tab === "watchlist" ? (
            <WatchlistView watchlist={watchlist} loading={wlLoading} />
          ) : tab === "news" ? (
            <NewsView news={news} filings={filings} />
          ) : (
            <DashboardHome watchlist={watchlist} news={news} filings={filings} loading={wlLoading} />
          )}
        </main>
      </div>
    </div>
  );
}

function DashboardHome({ watchlist, news, filings, loading }: { watchlist?: WatchlistItem[]; news?: NewsItem[]; filings?: Filing[]; loading: boolean }) {
  return (
    <div className="p-6 space-y-8 overflow-y-auto h-[calc(100vh-80px)]">
      {/* Watchlist Section */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-slate-100">Watchlist</h2>
          <span className="text-xs text-slate-500 bg-white/[0.04] px-3 py-1 rounded-full">
            {watchlist?.length || 0} stocks · Delayed ~15-20 min
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass p-5 h-40 shimmer" />
            ))}
          </div>
        ) : watchlist && watchlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {watchlist.slice(0, 4).map((item, i) => (
              <Link
                key={item.company.symbol}
                href={`/stock/${item.company.symbol}`}
                className="glass glass-hover glass-glow p-5 block animate-fade-blur"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="tstrip" style={{ backgroundColor: getToneColor(item.company.toneScore || 0.5) }} />
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-medium text-slate-200">{item.company.symbol}</h3>
                    <p className="text-xs text-slate-500 truncate max-w-[120px]">{item.company.name}</p>
                  </div>
                  <span
                    className="badge"
                    style={{
                      backgroundColor: `${getToneColor(item.company.toneScore || 0.5)}15`,
                      color: getToneColor(item.company.toneScore || 0.5),
                    }}
                  >
                    {getToneLabel(item.company.toneScore || 0.5)}
                  </span>
                </div>
                <div className="mb-3">
                  <span className="serif-num text-2xl text-slate-100">
                    {item.company.price ? (
                      <AnimatedNumber value={Number(item.company.price)} prefix="₹" />
                    ) : (
                      "—"
                    )}
                  </span>
                  {item.company.changePercent !== undefined && (
                    <div className={`flex items-center gap-1 mt-1 text-xs ${item.company.changePercent >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {item.company.changePercent >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      <span>{formatPercent(item.company.changePercent)}</span>
                    </div>
                  )}
                </div>
                {item.company.price && (
                  <Sparkline data={[item.company.price * 0.97, item.company.price * 0.98, item.company.price * 0.975, item.company.price * 0.99, item.company.price]} width={220} height={40} />
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className="glass p-8 text-center">
            <p className="text-slate-400 mb-2">Your watchlist is empty</p>
            <Link href="/screener" className="text-emerald-400 text-sm hover:underline">
              Browse stocks to add →
            </Link>
          </div>
        )}
      </section>

      {/* Quick Access */}
      <section>
        <h2 className="text-xl font-semibold text-slate-100 mb-5">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/screener" className="glass glass-hover p-6 block group relative overflow-hidden animate-fade-blur">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl group-hover:bg-emerald-500/10 transition-all" />
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <Filter className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-100 mb-1">Smart Screener</h3>
              <p className="text-sm text-slate-500">Filter and rank companies across 20+ metrics with AI-powered insights</p>
            </div>
          </Link>

          <Link href="/stock/RELIANCE" className="glass glass-hover p-6 block group relative overflow-hidden animate-fade-blur" style={{ animationDelay: "80ms" }}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-all" />
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-100 mb-1">Filing Analyzer</h3>
              <p className="text-sm text-slate-500">AI-generated summaries with red/green flags and tone analysis</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Activity */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-slate-100">Recent Filings & News</h2>
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            Combined feed
          </span>
        </div>

        <div className="space-y-3">
          {filings?.slice(0, 5).map((filing, i) => (
            <Link
              key={filing.id}
              href={`/stock/${filing.company.symbol}`}
              className="glass glass-hover p-4 flex items-start gap-4 animate-fade-blur"
              style={{ animationDelay: `${i * 100 + 200}ms` }}
            >
              <div className="w-1 self-stretch rounded-full" style={{ backgroundColor: getToneColor(filing.toneScore || 0.5) }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                  <span className="text-sm font-medium text-slate-200">{filing.company.name}</span>
                  <span className="text-xs text-slate-500">{filing.company.symbol}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-400">{filing.type}</span>
                </div>
                <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">{filing.aiSummary || "Analysis pending..."}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-xs text-slate-500">{formatDate(filing.filingDate)}</span>
                  {filing.toneScore !== null && (
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getToneColor(filing.toneScore) }} />
                      <span className="text-xs" style={{ color: getToneColor(filing.toneScore) }}>
                        Tone: {filing.toneScore.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 text-slate-500 group-hover:text-emerald-400 transition-colors">
                <span className="text-xs">Analyze</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}

          {!filings?.length && (
            <div className="glass p-8 text-center text-slate-500">
              <FileText className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p>No filings available yet</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function WatchlistView({ watchlist, loading }: { watchlist?: WatchlistItem[]; loading: boolean }) {
  const [alerts, setAlerts] = useState<Record<string, boolean>>({});

  if (loading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass p-5 h-48 shimmer" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 overflow-y-auto h-[calc(100vh-80px)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Your Watchlist</h2>
          <p className="text-sm text-slate-500 mt-0.5">{watchlist?.length || 0} stocks tracked · Delayed ~15-20 min</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {watchlist?.map((item, i) => {
          const alertOn = alerts[item.company.symbol] || item.alertEnabled;
          return (
            <div key={item.company.symbol} className="glass glass-hover p-5 relative overflow-hidden animate-fade-blur" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="tstrip" style={{ backgroundColor: getToneColor(item.company.toneScore || 0.5) }} />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-slate-200">{item.company.symbol}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[140px]">{item.company.name}</p>
                </div>
                <button
                  onClick={() => setAlerts((prev) => ({ ...prev, [item.company.symbol]: !prev[item.company.symbol] }))}
                  className={`p-1.5 rounded-lg transition-all ${alertOn ? "bg-emerald-500/15 text-emerald-400" : "text-slate-600 hover:text-slate-400 hover:bg-white/[0.04]"}`}
                >
                  {alertOn ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                </button>
              </div>

              <Link href={`/stock/${item.company.symbol}`} className="block mb-4">
                <div className="serif-num text-2xl text-slate-100">
                  {item.company.price ? <AnimatedNumber value={Number(item.company.price)} prefix="₹" /> : "—"}
                </div>
                {item.company.changePercent !== undefined && (
                  <div className={`flex items-center gap-1 text-xs mt-1 ${item.company.changePercent >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {item.company.changePercent >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    <span>{formatPercent(item.company.changePercent)}</span>
                  </div>
                )}
              </Link>

              {item.company.price && (
                <Sparkline data={[item.company.price * 0.97, item.company.price * 0.98, item.company.price * 0.975, item.company.price * 0.99, item.company.price]} width={240} height={45} />
              )}

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getToneColor(item.company.toneScore || 0.5) }} />
                  <span className="text-[10px] text-slate-500">{getToneLabel(item.company.toneScore || 0.5)}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-500">
                  <Calendar className="w-3 h-3" />
                  <span>Next: {daysUntil("2026-08-15")}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NewsView({ news, filings }: { news?: NewsItem[]; filings?: Filing[] }) {
  const combined = [
    ...(news || []).map((n) => ({ ...n, type: "news" as const, date: n.publishedAt })),
    ...(filings || []).map((f) => ({ ...f, type: "filing" as const, date: f.filingDate, title: f.type, source: "NSE/BSE" })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="p-6 overflow-y-auto h-[calc(100vh-80px)]">
      <h2 className="text-xl font-semibold text-slate-100 mb-5">News & Filings Feed</h2>
      <div className="space-y-3 max-w-3xl">
        {combined.map((item, i) => (
          <div key={`${item.type}-${i}`} className="glass p-4 animate-fade-blur" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${item.type === "filing" ? "bg-amber-500/10 text-amber-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                {item.type === "filing" ? "Filing" : "News"}
              </span>
              <span className="text-xs text-slate-500">{item.source}</span>
              <span className="text-xs text-slate-600">·</span>
              <span className="text-xs text-slate-500">{formatDate(item.date)}</span>
            </div>
            <h3 className="text-sm font-medium text-slate-200 mb-1">{item.title}</h3>
            {"summary" in item && item.summary && (
              <p className="text-sm text-slate-400 line-clamp-2">{item.summary}</p>
            )}
            {"aiSummary" in item && item.aiSummary && (
              <p className="text-sm text-slate-400 line-clamp-2">{item.aiSummary}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
