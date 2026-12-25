"use client";

import React from "react";
import { formatINR } from "@/data/studioData";

const CHART_PALETTE = [
  "#C59B5F",
  "#E6C994",
  "#B76E79",
  "#2F6E5B",
  "#4A6FA5",
  "#8C6239",
];

interface Slice {
  label: string;
  value: number;
}

/**
 * Animated SVG Donut / Pie Chart (SSR-safe, dark & light mode ready)
 */
export function DonutChartCard({
  title,
  subtitle,
  data,
  isCurrency = false,
}: {
  title: string;
  subtitle: string;
  data: Slice[];
  isCurrency?: boolean;
}) {
  const safeData = data.length > 0 ? data : [{ label: "No data yet", value: 1 }];
  const hasRealData = data.length > 0 && data.some((d) => d.value > 0);
  const total = safeData.reduce((sum, d) => sum + Math.max(0, d.value), 0) || 1;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  // Precompute cumulative segment offsets without mutating during render JSX
  const segments = safeData.reduce<
    { label: string; value: number; pct: number; dash: number; offset: number; color: string }[]
  >((acc, d, idx) => {
    const prevUsed = acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].dash : 0;
    const pct = Math.max(0, d.value) / total;
    const dash = pct * circumference;
    acc.push({
      label: d.label,
      value: d.value,
      pct: Math.round(pct * 100),
      dash,
      offset: prevUsed,
      color: hasRealData ? CHART_PALETTE[idx % CHART_PALETTE.length] : "#3A3029",
    });
    return acc;
  }, []);

  return (
    <div className="rounded-[28px] liquid-glass-surface liquid-glass-sheen p-5 sm:p-6 flex flex-col">
      <div className="mb-4">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
          {subtitle}
        </p>
        <h3 className="font-serif text-2xl font-semibold text-espresso mt-0.5">
          {title}
        </h3>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
        <div className="relative h-40 w-40 shrink-0">
          <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="var(--sand)"
              strokeWidth="18"
              opacity="0.4"
            />
            {segments.map((seg) => (
              <circle
                key={seg.label}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${seg.dash} ${circumference}`}
                strokeDashoffset={-seg.offset}
                className="transition-all duration-700 ease-out"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted">
              Total
            </span>
            <span className="font-serif text-xl font-bold text-espresso leading-tight px-2">
              {hasRealData ? (isCurrency ? formatINR(total) : total) : "0"}
            </span>
          </div>
        </div>

        <ul className="w-full space-y-2">
          {segments.map((seg) => (
            <li
              key={seg.label}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-espresso-soft truncate">{seg.label}</span>
              </span>
              <span className="font-semibold text-espresso shrink-0">
                {hasRealData
                  ? `${isCurrency ? formatINR(seg.value) : seg.value} (${seg.pct}%)`
                  : "—"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Animated Revenue & Order Trend Bar Graph
 */
export function RevenueBarGraph({
  data,
}: {
  data: { label: string; orders: number; revenue: number }[];
}) {
  const safe =
    data.length > 0
      ? data
      : [
          { label: "Mon", orders: 0, revenue: 0 },
          { label: "Tue", orders: 0, revenue: 0 },
          { label: "Wed", orders: 0, revenue: 0 },
          { label: "Thu", orders: 0, revenue: 0 },
          { label: "Fri", orders: 0, revenue: 0 },
        ];
  const maxRev = Math.max(...safe.map((d) => d.revenue), 1);

  return (
    <div className="rounded-[28px] liquid-glass-surface liquid-glass-sheen p-5 sm:p-6 flex flex-col">
      <div className="flex items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Last 7 Days Trend
          </p>
          <h3 className="font-serif text-2xl font-semibold text-espresso mt-0.5">
            Revenue &amp; Orders Graph
          </h3>
        </div>
        <span className="rounded-full liquid-glass-pill px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-deep">
          Live MySQL
        </span>
      </div>

      <div className="grid gap-3 items-end h-48 pt-4" style={{ gridTemplateColumns: `repeat(${safe.length}, minmax(0, 1fr))` }}>
        {safe.map((bar) => {
          const pct = Math.max(bar.revenue > 0 ? 12 : 4, Math.round((bar.revenue / maxRev) * 100));
          return (
            <div key={bar.label} className="group flex flex-col items-center justify-end h-full gap-2">
              <span className="text-[10px] font-semibold text-espresso opacity-80 group-hover:opacity-100 whitespace-nowrap">
                {bar.revenue > 0 ? formatINR(bar.revenue) : "₹0"}
              </span>
              <div className="w-full max-w-[44px] h-full flex items-end rounded-t-2xl bg-cream/60 overflow-hidden p-0.5">
                <div
                  className="w-full rounded-t-xl transition-all duration-700 ease-out"
                  style={{
                    height: `${pct}%`,
                    background:
                      bar.revenue > 0
                        ? "linear-gradient(180deg, #F0D7A2 0%, #C59B5F 55%, #8F6A35 100%)"
                        : "var(--sand)",
                  }}
                  title={`${bar.label}: ${formatINR(bar.revenue)} (${bar.orders} orders)`}
                />
              </div>
              <div className="text-center leading-tight">
                <p className="text-[10.5px] font-semibold text-espresso">{bar.label}</p>
                <p className="text-[9.5px] text-muted">{bar.orders} ord</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
