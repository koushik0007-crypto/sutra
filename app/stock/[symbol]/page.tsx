"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { Sparkline } from "@/components/sparkline";
import { AnimatedNumber } from "@/components/animated-number";
import { ToneChart } from "@/components/tone-chart";
import { useApi } from "@/hooks/use-api";
import { StockQuote, Filing, Flag, NewsItem } from "@/types";
import { formatPrice, formatPercent, formatDate, getToneColor, getToneLabel } from "@/lib/utils";
import { X, FileText, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, ChevronRight, Quote, Newspaper, Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";

export default function StockPage() {
  const params = useParams();
  const symbol = params.symbol as string;
  const [activeTab, setActiveTab] = useState<"summary" | "tone" | "flags" | "filing" | "news">("summary");
  const [expandedFlag, setExpandedFlag] = useState<string | null>(null);
  const [inWatchlist, setInWatchlist] = useState(false);

  const { data: quote, loading: quoteLoading } = useApi<StockQuote>(
    () => fetch(`/api/stocks?symbol=${symbol}`).then((r) => r.json()),
    { deps: [symbol] }
  );

  const { data: filings } = useApi<Filing[]>(
    () => fetch(`/api/filings?symbol=${symbol}&limit=5`).then((r) => r.json()),
    { deps: [symbol] }
  );

  const { data: news } = useApi<NewsItem[]>(
    () => fetch(`/api/news?symbol=${symbol}&limit=10`).then((r) => r.json()),
    { deps: [symbol] }
  );

  const latestFiling = filings?.[0];
  const toneData = [
    { quarter: "Q1 FY26", score: 0.45 },
    { quarter: "Q2 FY26", score: 0.52 },
    { quarter: "Q3 FY26", score: 0.61 },
    { quarter: "Q4 FY26", score: 0.58 },
    { quarter: "Q1 FY27", score: latestFiling?.toneScore || 0.65 },
  ];

  const toggleWatchlist = async () => {
    if (inWatchlist) {
      await fetch(`/api/watchlist?companyId=${symbol}`, { method: "DELETE" });
      setInWatchlist(false);
    } else {
      await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId: symbol }),
      });
      setInWatchlist(true);
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0B0D] text-slate-200 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-6">
            {/* Header */}
            <div className="glass p-6 mb-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-2xl font-semibold text-slate-100">{symbol}</h1>
                    <span className="text-sm text-slate-500 bg-white/[0.06] px-2.5 py-0.5 rounded-lg">
                      NSE
                    </span>
                    <button
                      onClick={toggleWatchlist}
                      className={`p-2 rounded-lg transition-all ${inWatchlist ? "bg-emerald-500/15 text-emerald-400" : "text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]"}`}
                    >
                      {inWatchlist ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-sm text-slate-400">{quote?.source === "nse" ? "NSE India" : "Yahoo Finance"} · Delayed ~15-20 min</p>
                </div>

                <div className="text-right">
                  {quoteLoading ? (
                    <div className="w-32 h-10 shimmer rounded" />
                  ) : quote ? (
                    <>
                      <div className="serif-num text-3xl text-slate-100">
                        <AnimatedNumber value={quote.price} prefix="₹" />
                      </div>
                      <div className={`flex items-center justify-end gap-1 mt-1 text-sm ${quote.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {quote.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span>{formatPercent(quote.changePercent)}</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-slate-500">Price unavailable</p>
                  )}
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 mt-6">
                {[
                  { id: "summary" as const, label: "Summary" },
                  { id: "tone" as const, label: "Tone Analysis" },
                  { id: "flags" as const, label: "Red/Green Flags" },
                  { id: "filing" as const, label: "Full Filing" },
                  { id: "news" as const, label: "News" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === "summary" && (
              <div className="animate-fade-blur">
                <div className="glass p-6 mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getToneColor(latestFiling?.toneScore || 0.5) }} />
                    <span className="text-sm font-medium" style={{ color: getToneColor(latestFiling?.toneScore || 0.5) }}>
                      {getToneLabel(latestFiling?.toneScore || 0.5)} Tone — Score: {(latestFiling?.toneScore || 0.5).toFixed(2)}
                    </span>
                  </div>

                  {latestFiling?.aiSummary ? (
                    <div className="prose prose-invert max-w-none">
                      {latestFiling.aiSummary.split("\n\n").map((para, i) => (
                        <p key={i} className="text-slate-300 leading-relaxed mb-4 last:mb-0 text-[15px]">
                          {para}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-500 text-center py-8">
                      <FileText className="w-8 h-8 mx-auto mb-3 opacity-50" />
                      <p>AI analysis pending for this filing</p>
                    </div>
                  )}
                </div>

                {quote && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: "Open", value: quote.open ? formatPrice(quote.open) : "—" },
                      { label: "High", value: quote.high ? formatPrice(quote.high) : "—" },
                      { label: "Low", value: quote.low ? formatPrice(quote.low) : "—" },
                      { label: "Volume", value: quote.volume ? quote.volume.toLocaleString("en-IN") : "—" },
                    ].map((m, i) => (
                      <div key={i} className="glass p-4 animate-fade-blur" style={{ animationDelay: `${i * 80}ms` }}>
                        <p className="text-xs text-slate-500 mb-1">{m.label}</p>
                        <p className="text-lg font-semibold text-slate-100">{m.value}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "tone" && (
              <div className="animate-fade-blur">
                <div className="glass p-6">
                  <h3 className="text-lg font-medium text-slate-100 mb-2">Management Tone Timeline</h3>
                  <p className="text-sm text-slate-500 mb-6">Sentiment analysis across last 5 quarters</p>
                  <div className="overflow-x-auto">
                    <ToneChart data={toneData} width={700} height={200} />
                  </div>
                  <div className="grid grid-cols-5 gap-4 mt-6">
                    {toneData.map((t, i) => (
                      <div key={i} className="glass p-3 text-center animate-fade-blur" style={{ animationDelay: `${i * 100}ms` }}>
                        <p className="text-xs text-slate-500 mb-1">{t.quarter}</p>
                        <p className="text-lg font-semibold" style={{ color: getToneColor(t.score) }}>
                          {t.score > 0 ? "+" : ""}{t.score.toFixed(2)}
                        </p>
                        <p className="text-[10px] text-slate-600 mt-0.5">{getToneLabel(t.score)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "flags" && (
              <div className="space-y-3 animate-fade-blur">
                {latestFiling?.flags?.map((flag, i) => (
                  <FlagCard
                    key={flag.id}
                    flag={flag}
                    index={i}
                    isExpanded={expandedFlag === flag.id}
                    onToggle={() => setExpandedFlag(expandedFlag === flag.id ? null : flag.id)}
                  />
                ))}
                {!latestFiling?.flags?.length && (
                  <div className="glass p-8 text-center text-slate-500">
                    <AlertTriangle className="w-8 h-8 mx-auto mb-3 opacity-50" />
                    <p>No flags available for this filing</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "filing" && (
              <div className="glass p-6 animate-fade-blur">
                <div className="flex items-center gap-3 mb-4">
                  <FileText className="w-5 h-5 text-slate-400" />
                  <h3 className="text-lg font-medium text-slate-100">{latestFiling?.type || "Filing"} — Full Text</h3>
                </div>
                <div className="space-y-4 text-sm text-slate-400 leading-relaxed">
                  <p>[Full filing text would be displayed here after PDF extraction. This connects to the document parsing pipeline.]</p>
                  {latestFiling?.sourceUrl && (
                    <a href={latestFiling.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline text-sm">
                      View original filing on NSE →
                    </a>
                  )}
                </div>
              </div>
            )}

            {activeTab === "news" && (
              <div className="space-y-3 animate-fade-blur">
                {news?.map((item, i) => (
                  <div key={i} className="glass p-4 animate-fade-blur" style={{ animationDelay: `${i * 60}ms` }}>
                    <div className="flex items-center gap-2 mb-2">
                      <Newspaper className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-xs text-slate-500">{item.source}</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-500">{formatDate(item.publishedAt)}</span>
                    </div>
                    <h4 className="text-sm font-medium text-slate-200 mb-1">{item.title}</h4>
                    {item.summary && <p className="text-sm text-slate-400 line-clamp-2">{item.summary}</p>}
                    <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-400 text-xs hover:underline mt-2 inline-block">
                      Read more →
                    </a>
                  </div>
                ))}
                {!news?.length && (
                  <div className="glass p-8 text-center text-slate-500">
                    <Newspaper className="w-8 h-8 mx-auto mb-3 opacity-50" />
                    <p>No news available</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function FlagCard({ flag, index, isExpanded, onToggle }: {
  flag: Flag;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const isGreen = flag.flagType === "green";

  return (
    <div className="glass overflow-hidden animate-fade-blur" style={{ animationDelay: `${index * 120}ms` }}>
      <button onClick={onToggle} className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/[0.02] transition-colors">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isGreen ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
          {isGreen ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 text-amber-400" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h4 className="text-sm font-medium text-slate-200">{flag.title}</h4>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${isGreen ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>
              {isGreen ? "Green Flag" : "Red Flag"}
            </span>
          </div>
          <p className="text-xs text-slate-500 truncate">{flag.description}</p>
        </div>
        <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 pl-[72px] animate-fade-blur">
          <div className="glass p-4 bg-white/[0.02]">
            <p className="text-sm text-slate-300 mb-3">{flag.description}</p>
            <div className="flex items-start gap-2 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06]">
              <Quote className="w-4 h-4 text-emerald-400/60 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-400 italic leading-relaxed">"{flag.citation}"</p>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs text-slate-500">AI Confidence:</span>
              <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-emerald-500/60" style={{ width: `${flag.confidence * 100}%` }} />
              </div>
              <span className="text-xs text-emerald-400">{(flag.confidence * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
