"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { Sparkline } from "@/components/sparkline";
import { useApi } from "@/hooks/use-api";
import { Company } from "@/types";
import { formatPrice, formatPercent, getToneColor, getToneLabel } from "@/lib/utils";
import { Filter, ArrowUpDown, Save, Check, SlidersHorizontal } from "lucide-react";

interface Filters {
  debtMax: number;
  marginMin: number;
  promoterMin: number;
  promoterMax: number;
  revenueMin: number;
  toneMin: number;
  sectors: string[];
  positiveTone: boolean;
}

const sectors = ["All Sectors", "IT Services", "Banking", "Conglomerate", "Telecom", "FMCG", "Pharma", "Auto", "Power", "Infrastructure", "NBFC", "Cement", "Consumer Durables"];

export default function ScreenerPage() {
  const [filters, setFilters] = useState<Filters>({
    debtMax: 2,
    marginMin: -5,
    promoterMin: -5,
    promoterMax: 5,
    revenueMin: 5,
    toneMin: 0,
    sectors: ["All Sectors"],
    positiveTone: false,
  });
  const [sortBy, setSortBy] = useState<keyof Company>("toneScore");
  const [sortDesc, setSortDesc] = useState(true);
  const [saved, setSaved] = useState(false);

  const { data: companies, loading } = useApi<Company[]>(
    () => fetch("/api/stocks").then((r) => r.json()),
    {}
  );

  const filtered = useMemo(() => {
    if (!companies) return [];
    let result = companies.filter((s: any) => {
      if ((s.debtToEquity || 0) > filters.debtMax) return false;
      if ((s.marginTrend || 0) < filters.marginMin) return false;
      if ((s.promoterChange || 0) < filters.promoterMin) return false;
      if ((s.promoterChange || 0) > filters.promoterMax) return false;
      if ((s.revenueGrowth || 0) < filters.revenueMin) return false;
      if ((s.toneScore || 0) < filters.toneMin) return false;
      if (filters.positiveTone && (s.toneScore || 0) < 0.5) return false;
      if (!filters.sectors.includes("All Sectors") && !filters.sectors.includes(s.sector || "")) return false;
      return true;
    });

    result.sort((a: any, b: any) => {
      const av = a[sortBy] || 0;
      const bv = b[sortBy] || 0;
      return sortDesc ? bv - av : av - bv;
    });

    return result;
  }, [companies, filters, sortBy, sortDesc]);

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSector = (sector: string) => {
    setFilters((prev) => {
      if (sector === "All Sectors") return { ...prev, sectors: ["All Sectors"] };
      const newSectors = prev.sectors.includes(sector)
        ? prev.sectors.filter((s) => s !== sector)
        : [...prev.sectors.filter((s) => s !== "All Sectors"), sector];
      return { ...prev, sectors: newSectors.length ? newSectors : ["All Sectors"] };
    });
  };

  const rangeBg = (val: number, min: number, max: number) => {
    const pct = ((val - min) / (max - min)) * 100;
    return `linear-gradient(to right, #10B981 0%, #10B981 ${pct}%, rgba(255,255,255,0.08) ${pct}%, rgba(255,255,255,0.08) 100%)`;
  };

  return (
    <div className="flex h-screen bg-[#0A0B0D] text-slate-200 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-hidden">
          <div className="flex h-full">
            {/* Filter Panel */}
            <aside className="w-80 glass overflow-y-auto shrink-0" style={{ borderRadius: 0, borderTop: "none", borderBottom: "none", borderLeft: "none" }}>
              <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-slate-100">Filters</h3>
                </div>
                <span className="text-xs text-slate-500">{filtered.length} results</span>
              </div>

              <div className="p-5 space-y-6">
                <FilterSlider label="Max Debt/Equity" value={filters.debtMax} min={0} max={5} step={0.1}
                  onChange={(v) => updateFilter("debtMax", v)} fmt={(v) => v.toFixed(1)} bg={rangeBg(filters.debtMax, 0, 5)} />
                <FilterSlider label="Min Margin Trend %" value={filters.marginMin} min={-50} max={50} step={1}
                  onChange={(v) => updateFilter("marginMin", v)} fmt={(v) => `${v}%`} bg={rangeBg(filters.marginMin, -50, 50)} />

                <div>
                  <label className="text-xs text-slate-500 mb-2 block">Promoter Holding Change</label>
                  <div className="flex gap-2">
                    <input type="number" value={filters.promoterMin} onChange={(e) => updateFilter("promoterMin", Number(e.target.value))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-emerald-500/30 outline-none" />
                    <input type="number" value={filters.promoterMax} onChange={(e) => updateFilter("promoterMax", Number(e.target.value))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-emerald-500/30 outline-none" />
                  </div>
                </div>

                <FilterSlider label="Min Revenue Growth %" value={filters.revenueMin} min={-20} max={50} step={1}
                  onChange={(v) => updateFilter("revenueMin", v)} fmt={(v) => `${v}%`} bg={rangeBg(filters.revenueMin, -20, 50)} />
                <FilterSlider label="Min Tone Score" value={filters.toneMin} min={-1} max={1} step={0.1}
                  onChange={(v) => updateFilter("toneMin", v)} fmt={(v) => v.toFixed(1)} bg={rangeBg(filters.toneMin, -1, 1)} />

                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-10 h-5 rounded-full transition-colors relative ${filters.positiveTone ? "bg-emerald-500/40" : "bg-white/[0.08]"}`}
                    onClick={() => updateFilter("positiveTone", !filters.positiveTone)}>
                    <div className={`w-4 h-4 rounded-full bg-emerald-400 absolute top-0.5 transition-all ${filters.positiveTone ? "left-5" : "left-0.5"}`} />
                  </div>
                  <span className="text-sm text-slate-300">Positive tone only</span>
                </label>

                <div>
                  <label className="text-xs text-slate-500 mb-2 block">Sector</label>
                  <div className="flex flex-wrap gap-2">
                    {sectors.map((sector) => (
                      <button key={sector} onClick={() => toggleSector(sector)}
                        className={`px-3 py-1.5 rounded-lg text-xs transition-all border ${filters.sectors.includes(sector)
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                          : "bg-white/[0.04] text-slate-400 border-white/[0.06] hover:bg-white/[0.06]"
                          }`}>
                        {sector}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={() => setSaved(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/15 transition-all text-sm font-medium">
                  {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {saved ? "Screen Saved" : "Save This Screen"}
                </button>
              </div>
            </aside>

            {/* Results Panel */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-slate-100">Screen Results</h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Sort by:</span>
                  {[
                    { key: "toneScore" as const, label: "Tone" },
                    { key: "revenueGrowth" as const, label: "Revenue" },
                    { key: "pe" as const, label: "P/E" },
                  ].map((s) => (
                    <button key={s.key} onClick={() => {
                      if (sortBy === s.key) setSortDesc(!sortDesc);
                      else { setSortBy(s.key); setSortDesc(true); }
                    }}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs transition-all border ${sortBy === s.key
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-white/[0.04] text-slate-400 border-white/[0.06] hover:bg-white/[0.06]"
                        }`}>
                      {s.label}
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="glass p-4 h-20 shimmer" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((s: any, i: number) => (
                    <Link key={s.symbol} href={`/stock/${s.symbol}`}
                      className="glass glass-hover p-4 flex items-center gap-4 animate-fade-blur"
                      style={{ animationDelay: `${i * 60}ms` }}>
                      <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center text-xs font-semibold text-slate-300 shrink-0">
                        {i + 1}
                      </div>
                      <div className="w-40 shrink-0">
                        <h4 className="text-sm font-medium text-slate-200">{s.name}</h4>
                        <p className="text-xs text-slate-500">{s.symbol} · {s.sector}</p>
                      </div>
                      <div className="flex-1 grid grid-cols-4 gap-4">
                        <Metric label="Tone" value={(s.toneScore || 0).toFixed(2)} color={getToneColor(s.toneScore || 0)} />
                        <Metric label="Revenue" value={`${s.revenueGrowth || 0}%`} positive={(s.revenueGrowth || 0) > 10} />
                        <Metric label="Debt/EQ" value={(s.debtToEquity || 0).toFixed(2)} positive={(s.debtToEquity || 0) < 1} />
                        <Metric label="Margin" value={`${(s.marginTrend || 0) > 0 ? "+" : ""}${s.marginTrend || 0}%`} positive={(s.marginTrend || 0) > 0} />
                      </div>
                      <div className="shrink-0">
                        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {getToneLabel(s.toneScore || 0)}
                        </span>
                      </div>
                    </Link>
                  ))}

                  {filtered.length === 0 && (
                    <div className="glass p-12 text-center">
                      <Filter className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                      <p className="text-slate-400 mb-1">No stocks match your filters</p>
                      <p className="text-sm text-slate-600">Try adjusting your criteria</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function FilterSlider({ label, value, min, max, step, onChange, fmt, bg }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; fmt: (v: number) => string; bg: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs text-slate-500">{label}</label>
        <span className="text-xs text-emerald-400 font-medium">{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{ background: bg, accentColor: "#10B981" }} />
    </div>
  );
}

function Metric({ label, value, color, positive }: { label: string; value: string; color?: string; positive?: boolean }) {
  const textColor = color || (positive ? "#10B981" : positive === false ? "#F59E0B" : "#94A3B8");
  return (
    <div>
      <p className="text-[10px] text-slate-500 mb-0.5">{label}</p>
      <p className="text-sm font-medium" style={{ color: textColor }}>{value}</p>
    </div>
  );
}
