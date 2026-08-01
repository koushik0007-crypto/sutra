"use client";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: { icon: 28, text: "text-base" },
    md: { icon: 36, text: "text-lg" },
    lg: { icon: 48, text: "text-2xl" },
  };
  const s = sizes[size];

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex items-center justify-center rounded-xl border border-emerald-500/20"
        style={{
          width: s.icon,
          height: s.icon,
          background: "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.05))",
        }}
      >
        <svg width={s.icon * 0.5} height={s.icon * 0.5} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
            stroke="#10B981"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M8 12c0-2.21 1.79-4 4-4s4 1.79 4 4-1.79 4-4 4"
            stroke="#10B981"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M12 8v8M8 12h8"
            stroke="#10B981"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      </div>
      {showText && (
        <div>
          <span className={`${s.text} font-semibold text-slate-100 tracking-tight`}>Sutra</span>
          {size === "lg" && (
            <p className="text-xs text-slate-500 -mt-0.5">Filings & Screening</p>
          )}
        </div>
      )}
    </div>
  );
}
