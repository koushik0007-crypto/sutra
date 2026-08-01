"use client";

interface ToneData {
  quarter: string;
  score: number;
}

interface ToneChartProps {
  data: ToneData[];
  width?: number;
  height?: number;
}

export function ToneChart({ data, width = 600, height = 180 }: ToneChartProps) {
  if (data.length < 2) return null;

  const pad = { t: 20, r: 30, b: 40, l: 40 };
  const cw = width - pad.l - pad.r;
  const ch = height - pad.t - pad.b;

  const pts = data.map((d, i) => ({
    x: pad.l + (i / (data.length - 1)) * cw,
    y: pad.t + ch - ((d.score + 1) / 2) * ch,
    label: d.quarter,
    score: d.score,
  }));

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cpx = (prev.x + curr.x) / 2;
    d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  const midY = pad.t + ch / 2;
  const areaD = d + ` L ${pts[pts.length - 1].x} ${midY} L ${pts[0].x} ${midY} Z`;
  const gid = `tg-${Math.random().toString(36).slice(2, 8)}`;
  const lgid = `tlg-${Math.random().toString(36).slice(2, 8)}`;

  const getColor = (s: number) => (s >= 0.7 ? "#10B981" : s >= 0.4 ? "#F59E0B" : "#EF4444");

  let lineStops = "";
  pts.forEach((p, i) => {
    lineStops += `<stop offset="${(i / (pts.length - 1)) * 100}%" stop-color="${getColor(p.score)}"/>`;
  });

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10B981" stopOpacity={0.2} />
          <stop offset="50%" stopColor="#F59E0B" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#EF4444" stopOpacity={0.05} />
        </linearGradient>
        <linearGradient id={lgid} x1="0" y1="0" x2="1" y2="0">
          <div dangerouslySetInnerHTML={{ __html: lineStops }} />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[0, 0.5, 1].map((t, i) => (
        <line
          key={i}
          x1={pad.l}
          y1={20 + (height - 60) * (1 - t)}
          x2={width - 30}
          y2={20 + (height - 60) * (1 - t)}
          stroke="rgba(255,255,255,0.05)"
          strokeDasharray="4 4"
        />
      ))}
      <text x={25} y={25} textAnchor="end" fill="#64748B" fontSize={10}>+1.0</text>
      <text x={25} y={height / 2 - 5} textAnchor="end" fill="#64748B" fontSize={10}>0</text>
      <text x={25} y={height - 25} textAnchor="end" fill="#64748B" fontSize={10}>-1.0</text>
      <line
        x1={pad.l}
        y1={(height - 40) / 2 + 20}
        x2={width - 30}
        y2={(height - 40) / 2 + 20}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={1}
      />
      <path d={areaD} fill={`url(#${gid})`} />
      <path
        d={d}
        fill="none"
        stroke={`url(#${lgid})`}
        strokeWidth={2.5}
        strokeLinecap="round"
        filter="url(#glow)"
      />
      {pts.map((p, i) => (
        <g key={i}>
          <circle
            cx={p.x}
            cy={p.y}
            r={5}
            fill={getColor(p.score)}
            stroke="#0A0B0D"
            strokeWidth={2}
            filter="url(#glow)"
          />
          <text x={p.x} y={height - 8} textAnchor="middle" fill="#94A3B8" fontSize={10} fontFamily="Inter">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
