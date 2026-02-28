'use client'

import { useState, useCallback, useEffect } from 'react'
import {
  Download,
  FileSpreadsheet,
  FileText,
  Globe2,
  TrendingUp,
  BarChart2,
  Users,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import FiltersPanel, { type FilterValues } from '@/components/dashboard/FiltersPanel'
import SalaryCard from '@/components/dashboard/SalaryCard'
import SalaryChart from '@/components/dashboard/SalaryChart'
import SalaryRangeBar from '@/components/dashboard/SalaryRangeBar'
import DataSourceInfo from '@/components/dashboard/DataSourceInfo'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Button from '@/components/ui/Button'
import type { SalaryData, HistoricalDataPoint } from '@/types/salary'
import { formatUSD, formatNumber } from '@/lib/utils/format'
import { generatePDF } from '@/lib/utils/pdf-export'

const DEFAULT_FILTERS: FilterValues = {
  country: 'US',
  industry: 'tech',
  jobFunction: 'engineering',
  seniority: 'senior',
  year: 2025,
}

export default function DashboardPage() {
  const [filters, setFilters]     = useState<FilterValues>(DEFAULT_FILTERS)
  const [salary, setSalary]       = useState<SalaryData | null>(null)
  const [history, setHistory]     = useState<HistoricalDataPoint[]>([])
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [showPPP, setShowPPP]     = useState(false)
  const [exporting, setExporting] = useState<'pdf' | 'excel' | null>(null)

  const fetchSalary = useCallback(async (f: FilterValues = filters) => {
    setLoading(true)
    setError(null)

    const params = new URLSearchParams({
      country:   f.country,
      industry:  f.industry,
      function:  f.jobFunction,
      seniority: f.seniority,
      year:      String(f.year),
    })

    try {
      const res = await fetch(`/api/salaries?${params}`)
      if (!res.ok) throw new Error(await res.text())
      const json = await res.json()
      setSalary(json.data)
      setHistory(json.history)
    } catch (e: any) {
      setError(e.message ?? 'Failed to fetch salary data')
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Auto-fetch on first render with defaults
  useEffect(() => { fetchSalary(DEFAULT_FILTERS) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleExportExcel = async () => {
    if (!salary) return
    setExporting('excel')
    try {
      const res = await fetch('/api/export/excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country:  filters.country,
          industry: filters.industry,
          function: filters.jobFunction,
          seniority: filters.seniority,
          year: filters.year,
        }),
      })
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `salaryiq-${filters.country}-${filters.jobFunction}-${filters.seniority}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(null)
    }
  }

  const handleExportPDF = async () => {
    if (!salary) return
    setExporting('pdf')
    try {
      await generatePDF(salary, history)
    } finally {
      setExporting(null)
    }
  }

  // YoY change for current year vs previous
  const yoyChange =
    history.length >= 2
      ? ((history[history.length - 1].average_salary_usd - history[history.length - 2].average_salary_usd) /
          history[history.length - 2].average_salary_usd) *
        100
      : undefined

  return (
    <>
      <Navbar
        title="Salary Intelligence Dashboard"
        subtitle="Benchmark compensation data across 46 countries · 12 industries · 6 seniority levels"
      />

      <div className="pt-16 flex-1">
        <div className="p-6 space-y-4">
          {/* Filters */}
          <FiltersPanel
            values={filters}
            onChange={setFilters}
            onApply={() => fetchSalary()}
            loading={loading}
          />

          {/* Error state */}
          {error && (
            <div className="card p-4 border-red-200 bg-red-50">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Loading */}
          {loading && !salary && (
            <div className="card p-16">
              <LoadingSpinner size="lg" text="Fetching salary benchmarks..." />
            </div>
          )}

          {/* Empty state */}
          {!loading && !salary && !error && (
            <EmptyState onLoad={() => fetchSalary()} />
          )}

          {/* Results */}
          {salary && (
            <>
              {/* Context bar */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-semibold text-slate-700">
                    {salary.country.flag_emoji} {salary.country.name} ·{' '}
                    {salary.industry.name} · {salary.job_function.name} ·{' '}
                    {salary.seniority_level.name} · {salary.year}
                  </span>
                  <span className="text-xs text-slate-400">
                    n = {formatNumber(salary.sample_size)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* PPP toggle */}
                  <button
                    onClick={() => setShowPPP(p => !p)}
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-primary-600 transition-colors"
                  >
                    {showPPP
                      ? <ToggleRight size={18} className="text-primary-600" />
                      : <ToggleLeft size={18} className="text-slate-400" />
                    }
                    PPP Adjustment
                  </button>

                  {/* Export */}
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={exporting === 'excel'}
                    onClick={handleExportExcel}
                    icon={<FileSpreadsheet size={14} />}
                  >
                    Excel
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={exporting === 'pdf'}
                    onClick={handleExportPDF}
                    icon={<FileText size={14} />}
                  >
                    PDF
                  </Button>
                </div>
              </div>

              {/* KPI cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <SalaryCard
                  label="Average Annual Salary"
                  usd={salary.average_salary_usd}
                  localAmount={salary.average_salary_local}
                  localSymbol={salary.country.currency_symbol}
                  localCode={salary.country.currency_code}
                  pppAdjusted={salary.ppp_adjusted_usd}
                  showPPP={showPPP}
                  variant="primary"
                  change={yoyChange}
                  tooltip="Mean of all salary data points for the selected filters"
                />
                <SalaryCard
                  label="Median Salary"
                  usd={salary.median_salary_usd}
                  localAmount={salary.median_salary_local}
                  localSymbol={salary.country.currency_symbol}
                  localCode={salary.country.currency_code}
                  tooltip="50th percentile — half earn above, half below"
                />
                <SalaryCard
                  label="25th Percentile"
                  usd={salary.p25_salary_usd}
                  localAmount={salary.p25_salary_local}
                  localSymbol={salary.country.currency_symbol}
                  localCode={salary.country.currency_code}
                  tooltip="Lower quartile — 75% of people earn more than this"
                />
                <SalaryCard
                  label="75th Percentile"
                  usd={salary.p75_salary_usd}
                  localAmount={salary.p75_salary_local}
                  localSymbol={salary.country.currency_symbol}
                  localCode={salary.country.currency_code}
                  tooltip="Upper quartile — 25% of people earn more than this"
                />
              </div>

              {/* Charts row */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                <div className="lg:col-span-3">
                  <SalaryChart data={history} countryName={salary.country.name} />
                </div>
                <div className="lg:col-span-2">
                  <SalaryRangeBar
                    p25={salary.p25_salary_usd}
                    median={salary.median_salary_usd}
                    average={salary.average_salary_usd}
                    p75={salary.p75_salary_usd}
                    pppAdjusted={salary.ppp_adjusted_usd}
                    showPPP={showPPP}
                  />
                </div>
              </div>

              {/* Additional stats + data source */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <DataSourceInfo data={salary} />
                </div>
                <div className="card p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-slate-700">Quick Insights</h3>
                  <InsightRow
                    icon={<Globe2 size={14} />}
                    label="PPP Cost-of-Living Factor"
                    value={`${salary.country.ppp_factor.toFixed(2)}x USD`}
                    sub="Relative purchasing power"
                  />
                  <InsightRow
                    icon={<TrendingUp size={14} />}
                    label="5-Year Salary Growth"
                    value={
                      history.length >= 2
                        ? `+${(((history[history.length - 1].average_salary_usd - history[0].average_salary_usd) / history[0].average_salary_usd) * 100).toFixed(1)}%`
                        : '—'
                    }
                    sub="CAGR over 5 years"
                  />
                  <InsightRow
                    icon={<BarChart2 size={14} />}
                    label="Salary Range Width"
                    value={formatUSD(salary.p75_salary_usd - salary.p25_salary_usd)}
                    sub="IQR (P75 − P25)"
                  />
                  <InsightRow
                    icon={<Users size={14} />}
                    label="Sample Size"
                    value={formatNumber(salary.sample_size)}
                    sub={`Confidence: ${salary.confidence}`}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

function InsightRow({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center text-primary-500 flex-shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-semibold text-slate-800">{value}</p>
        <p className="text-[11px] text-slate-400">{sub}</p>
      </div>
    </div>
  )
}

function EmptyState({ onLoad }: { onLoad: () => void }) {
  return (
    <div className="card p-16 flex flex-col items-center justify-center text-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center">
        <BarChart2 size={28} className="text-primary-400" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-slate-700">Select filters to view salary data</h3>
        <p className="text-sm text-slate-400 mt-1">
          Choose a country, industry, job function, and seniority level, then click Apply.
        </p>
      </div>
      <Button onClick={onLoad} icon={<Download size={14} />}>
        Load Default (US · Tech · Engineering · Senior)
      </Button>
    </div>
  )
}
