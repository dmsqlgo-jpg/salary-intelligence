'use client'

import { formatUSD } from '@/lib/utils/format'

interface SalaryRangeBarProps {
  p25: number
  median: number
  average: number
  p75: number
  pppAdjusted?: number
  showPPP?: boolean
}

export default function SalaryRangeBar({
  p25,
  median,
  average,
  p75,
  pppAdjusted,
  showPPP = false,
}: SalaryRangeBarProps) {
  // Extend range by 10% on each side for visual padding
  const min = p25 * 0.88
  const max = p75 * 1.12
  const range = max - min

  const pct = (val: number) => Math.max(0, Math.min(100, ((val - min) / range) * 100))

  const p25Pct   = pct(p25)
  const p75Pct   = pct(p75)
  const medPct   = pct(median)
  const avgPct   = pct(average)
  const pppPct   = pppAdjusted ? pct(pppAdjusted) : null

  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Salary Range Distribution</h3>

      {/* Bar */}
      <div className="relative h-10 mb-6">
        {/* Full track */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-slate-100 rounded-full" />

        {/* IQR band (p25 → p75) */}
        <div
          className="absolute top-1/2 -translate-y-1/2 h-2 bg-primary-200 rounded-full"
          style={{ left: `${p25Pct}%`, width: `${p75Pct - p25Pct}%` }}
        />

        {/* p25 marker */}
        <Marker pct={p25Pct} label="P25" value={formatUSD(p25, true)} color="text-slate-500" />

        {/* Median marker */}
        <Marker pct={medPct} label="Median" value={formatUSD(median, true)} color="text-primary-600" tall />

        {/* p75 marker */}
        <Marker pct={p75Pct} label="P75" value={formatUSD(p75, true)} color="text-slate-500" />

        {/* Average marker (diamond) */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
          style={{ left: `${avgPct}%` }}
        >
          <div className="w-3 h-3 rotate-45 bg-amber-400 border-2 border-white shadow-sm" title={`Average: ${formatUSD(average)}`} />
        </div>

        {/* PPP marker */}
        {showPPP && pppPct !== null && (
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
            style={{ left: `${pppPct}%` }}
          >
            <div className="w-3 h-3 rounded-full bg-purple-400 border-2 border-white shadow-sm" title={`PPP-adjusted: ${formatUSD(pppAdjusted!)}`} />
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
        <LegendItem color="bg-primary-500 rounded-full" label="Median" />
        <LegendItem color="bg-amber-400 rotate-45 inline-block" label="Average" diamond />
        <LegendItem color="bg-primary-200" label="IQR (P25–P75)" />
        {showPPP && <LegendItem color="bg-purple-400 rounded-full" label="PPP-Adjusted" />}
      </div>
    </div>
  )
}

function Marker({
  pct,
  label,
  value,
  color,
  tall = false,
}: {
  pct: number
  label: string
  value: string
  color: string
  tall?: boolean
}) {
  return (
    <div
      className="absolute top-1/2 -translate-x-1/2"
      style={{ left: `${pct}%` }}
    >
      <div className={`w-0.5 bg-current ${tall ? 'h-8 -translate-y-4' : 'h-5 -translate-y-2.5'} ${color}`} />
      <div className={`absolute -top-7 -translate-x-1/2 left-0 text-[10px] font-medium whitespace-nowrap ${color}`}>
        {value}
      </div>
      <div className={`absolute top-3 -translate-x-1/2 left-0 text-[9px] text-slate-400 whitespace-nowrap`}>
        {label}
      </div>
    </div>
  )
}

function LegendItem({
  color,
  label,
  diamond = false,
}: {
  color: string
  label: string
  diamond?: boolean
}) {
  return (
    <div className="flex items-center gap-1.5">
      {diamond ? (
        <span className={`w-2.5 h-2.5 ${color}`} />
      ) : (
        <span className={`w-2.5 h-2.5 rounded ${color}`} />
      )}
      <span>{label}</span>
    </div>
  )
}
