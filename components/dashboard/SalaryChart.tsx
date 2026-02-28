'use client'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts'
import type { HistoricalDataPoint } from '@/types/salary'
import { formatUSD } from '@/lib/utils/format'

interface SalaryChartProps {
  data: HistoricalDataPoint[]
  countryName: string
}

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
          <span className="font-semibold text-slate-800">{formatUSD(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function SalaryChart({ data, countryName }: SalaryChartProps) {
  if (!data.length) return null

  const currentYear = data[data.length - 1]?.year
  const growthPct =
    data.length >= 2
      ? (((data[data.length - 1].average_salary_usd - data[0].average_salary_usd) /
          data[0].average_salary_usd) *
          100).toFixed(1)
      : null

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-700">5-Year Salary Trend</h3>
          <p className="text-xs text-slate-400 mt-0.5">{countryName} · All figures in USD</p>
        </div>
        {growthPct && (
          <div className="text-right">
            <p className="text-xs text-slate-400">5-yr growth</p>
            <p className="text-lg font-bold text-emerald-600">+{growthPct}%</p>
          </div>
        )}
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatUSD(v, true)}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
            iconType="circle"
            iconSize={8}
          />
          <ReferenceLine
            x={currentYear}
            stroke="#e2e8f0"
            strokeDasharray="4 4"
            label={{ value: 'Now', position: 'top', fontSize: 10, fill: '#94a3b8' }}
          />
          <Line
            type="monotone"
            dataKey="average_salary_usd"
            name="Average"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ r: 3, fill: '#2563eb' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="median_salary_usd"
            name="Median"
            stroke="#06b6d4"
            strokeWidth={2}
            dot={{ r: 3, fill: '#06b6d4' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="p75_salary_usd"
            name="P75"
            stroke="#e2e8f0"
            strokeWidth={1.5}
            dot={false}
            strokeDasharray="4 3"
          />
          <Line
            type="monotone"
            dataKey="p25_salary_usd"
            name="P25"
            stroke="#e2e8f0"
            strokeWidth={1.5}
            dot={false}
            strokeDasharray="4 3"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
