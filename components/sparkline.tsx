"use client";

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}

export function Sparkline({ data, width = 80, height = 30, color }: SparklineProps) {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 2;
  const cw = width - pad * 2;
  const ch = height - pad * 2;

  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * cw,
    y: pad + ch - ((v - min) / range) * ch,
  }));

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cpx = (prev.x + curr.x) / 2;
    d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  const isPos = data[data.length - 1] >= data[0];
  const c = color || (isPos ? "#10B981" : "#EF4444");
  const gid = `sg-${Math.random().toString(36).slice(2, 8)}`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity={0.3} />
          <stop offset="100%" stopColor={c} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${d} L ${pts[pts.length - 1].x} ${height} L ${pts[0].x} ${height} Z`} fill={`url(#${gid})`} />
      <path
        d={d}
        fill="none"
        stroke={c}
        strokeWidth={1.5}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 3px ${c}40)` }}
      />
    </svg>
  );
}
