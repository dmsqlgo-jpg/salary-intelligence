'use client'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts'
import type { ComparisonResult } from '@/types/salary'
import { formatUSD, formatPercent } from '@/lib/utils/format'
import Badge from '@/components/ui/Badge'

interface ComparisonViewProps {
  result: ComparisonResult
  showPPP?: boolean
}

const COLORS = { c1: '#2563eb', c2: '#06b6d4' }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-card-lg p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4 mb-1">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-slate-500">{p.name}</span>
          </span>
          <span className="font-semibold">{formatUSD(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function ComparisonView({ result, showPPP = false }: ComparisonViewProps) {
  const { country1: c1, country2: c2, history1, history2 } = result

  // Bar chart data
  const barData = [
    { metric: 'Average',  [c1.country.code]: c1.average_salary_usd, [c2.country.code]: c2.average_salary_usd },
    { metric: 'Median',   [c1.country.code]: c1.median_salary_usd,  [c2.country.code]: c2.median_salary_usd  },
    { metric: 'P25',      [c1.country.code]: c1.p25_salary_usd,     [c2.country.code]: c2.p25_salary_usd     },
    { metric: 'P75',      [c1.country.code]: c1.p75_salary_usd,     [c2.country.code]: c2.p75_salary_usd     },
    ...(showPPP
      ? [{ metric: 'PPP Adj.', [c1.country.code]: c1.ppp_adjusted_usd, [c2.country.code]: c2.ppp_adjusted_usd }]
      : []),
  ]

  // Line chart overlay data
  const lineData = history1.map((h, i) => ({
    year: h.year,
    [c1.country.name]: h.average_salary_usd,
    [c2.country.name]: history2[i]?.average_salary_usd ?? 0,
  }))

  const diffUSD = result.difference_usd
  const diffPct = result.difference_percent

  return (
    <div className="space-y-4">
      {/* Summary banner */}
      <div className="card p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CountryBlock data={c1} color={COLORS.c1} showPPP={showPPP} rank={1} />
          <div className="flex flex-col items-center justify-center gap-1 py-3">
            <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Difference</p>
            <p className={`text-2xl font-bold ${diffUSD >= 0 ? 'text-primary-600' : 'text-rose-500'}`}>
              {diffUSD >= 0 ? '+' : ''}{formatUSD(Math.abs(diffUSD))}
            </p>
            <Badge variant={diffPct >= 0 ? 'info' : 'error'}>
              {formatPercent(diffPct)}
            </Badge>
            {showPPP && (
              <p className="text-xs text-slate-400 mt-1">
                PPP: {result.ppp_difference_usd >= 0 ? '+' : ''}{formatUSD(Math.abs(result.ppp_difference_usd))}
                {' '}({formatPercent(result.ppp_difference_percent)})
              </p>
            )}
          </div>
          <CountryBlock data={c2} color={COLORS.c2} showPPP={showPPP} rank={2} />
        </div>
      </div>

      {/* Bar chart */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Side-by-Side Salary Comparison</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={barData} margin={{ top: 4, right: 8, bottom: 0, left: 8 }} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="metric" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={(v) => formatUSD(v, true)} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={58} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" iconSize={8} />
            <Bar dataKey={c1.country.code} name={c1.country.name} fill={COLORS.c1} radius={[4, 4, 0, 0]} />
            <Bar dataKey={c2.country.code} name={c2.country.name} fill={COLORS.c2} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Trend overlay */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-1">Average Salary Trend (USD)</h3>
        <p className="text-xs text-slate-400 mb-4">5-year historical comparison</p>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={lineData} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={(v) => formatUSD(v, true)} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={58} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" iconSize={8} />
            <Line type="monotone" dataKey={c1.country.name} stroke={COLORS.c1} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey={c2.country.name} stroke={COLORS.c2} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Comparison table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700">Detailed Comparison Table</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Metric</th>
                <th className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: COLORS.c1 }}>
                  {c1.country.flag_emoji} {c1.country.name}
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: COLORS.c2 }}>
                  {c2.country.flag_emoji} {c2.country.name}
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { label: 'Average (USD)',       v1: c1.average_salary_usd,    v2: c2.average_salary_usd    },
                { label: 'Median (USD)',        v1: c1.median_salary_usd,     v2: c2.median_salary_usd     },
                { label: 'P25 (USD)',           v1: c1.p25_salary_usd,        v2: c2.p25_salary_usd        },
                { label: 'P75 (USD)',           v1: c1.p75_salary_usd,        v2: c2.p75_salary_usd        },
                { label: 'PPP-Adjusted (USD)',  v1: c1.ppp_adjusted_usd,      v2: c2.ppp_adjusted_usd      },
                { label: `Local (${c1.country.currency_code})`, v1: c1.average_salary_local, v2: null, raw1: `${c1.country.currency_symbol}${c1.average_salary_local.toLocaleString()}` },
                { label: `Local (${c2.country.currency_code})`, v1: null, v2: c2.average_salary_local, raw2: `${c2.country.currency_symbol}${c2.average_salary_local.toLocaleString()}` },
              ].map((row) => {
                const delta = row.v1 != null && row.v2 != null ? row.v1 - row.v2 : null
                const deltaPct = delta != null && row.v2 ? (delta / row.v2) * 100 : null
                return (
                  <tr key={row.label} className="hover:bg-slate-50">
                    <td className="px-5 py-3 text-slate-700 font-medium">{row.label}</td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      {(row as any).raw1 ?? (row.v1 != null ? formatUSD(row.v1) : '—')}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      {(row as any).raw2 ?? (row.v2 != null ? formatUSD(row.v2) : '—')}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {delta != null && deltaPct != null ? (
                        <span className={`font-semibold ${delta >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {delta >= 0 ? '+' : ''}{formatUSD(Math.abs(delta))}
                          <span className="text-xs font-normal ml-1 opacity-70">
                            ({formatPercent(deltaPct)})
                          </span>
                        </span>
                      ) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function CountryBlock({
  data,
  color,
  showPPP,
  rank,
}: {
  data: ComparisonResult['country1']
  color: string
  showPPP: boolean
  rank: number
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{data.country.flag_emoji}</span>
        <div>
          <p className="text-sm font-bold text-slate-900">{data.country.name}</p>
          <p className="text-xs text-slate-400">{data.country.region}</p>
        </div>
      </div>
      <div>
        <p className="text-xs text-slate-400 mb-0.5">Average Annual Salary</p>
        <p className="text-xl font-bold" style={{ color }}>
          {formatUSD(data.average_salary_usd)}
        </p>
        <p className="text-xs text-slate-500">
          {data.country.currency_symbol}{data.average_salary_local.toLocaleString()} {data.country.currency_code}
        </p>
        {showPPP && (
          <p className="text-xs text-slate-400 mt-1">
            PPP: <span className="font-medium text-slate-600">{formatUSD(data.ppp_adjusted_usd)}</span>
          </p>
        )}
      </div>
      <div className="flex gap-3 text-xs text-slate-500">
        <span>P25: <strong>{formatUSD(data.p25_salary_usd, true)}</strong></span>
        <span>P75: <strong>{formatUSD(data.p75_salary_usd, true)}</strong></span>
      </div>
    </div>
  )
}
