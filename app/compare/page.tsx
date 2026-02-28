'use client'

import { useState, useEffect, useCallback } from 'react'
import { GitCompare, ToggleLeft, ToggleRight, FileSpreadsheet, FileText } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ComparisonView from '@/components/compare/ComparisonView'
import type { Country, Industry, JobFunction, SeniorityLevel, ComparisonResult } from '@/types/salary'
import { generatePDF } from '@/lib/utils/pdf-export'

const YEARS = [2025, 2024, 2023, 2022, 2021]

interface CompareFilters {
  country1: string
  country2: string
  industry: string
  jobFunction: string
  seniority: string
  year: number
}

const DEFAULTS: CompareFilters = {
  country1:    'US',
  country2:    'IN',
  industry:    'tech',
  jobFunction: 'engineering',
  seniority:   'senior',
  year:        2025,
}

export default function ComparePage() {
  const [filters, setFilters]       = useState<CompareFilters>(DEFAULTS)
  const [countries, setCountries]   = useState<Country[]>([])
  const [industries, setIndustries] = useState<Industry[]>([])
  const [functions, setFunctions]   = useState<JobFunction[]>([])
  const [seniorities, setSeniorities] = useState<SeniorityLevel[]>([])
  const [result, setResult]         = useState<ComparisonResult | null>(null)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState<string | null>(null)
  const [showPPP, setShowPPP]       = useState(false)
  const [exporting, setExporting]   = useState<'pdf' | 'excel' | null>(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/countries').then(r => r.json()),
      fetch('/api/industries').then(r => r.json()),
      fetch('/api/job-functions').then(r => r.json()),
      fetch('/api/seniority-levels').then(r => r.json()),
    ]).then(([c, i, j, s]) => {
      setCountries(c.data)
      setIndustries(i.data)
      setFunctions(j.data)
      setSeniorities(s.data)
    })
  }, [])

  const fetchComparison = useCallback(async (f: CompareFilters = filters) => {
    if (!f.country1 || !f.country2 || !f.industry || !f.jobFunction || !f.seniority) return
    if (f.country1 === f.country2) {
      setError('Please select two different countries.')
      return
    }
    setLoading(true)
    setError(null)

    const params = new URLSearchParams({
      country1:  f.country1,
      country2:  f.country2,
      industry:  f.industry,
      function:  f.jobFunction,
      seniority: f.seniority,
      year:      String(f.year),
    })

    try {
      const res = await fetch(`/api/compare?${params}`)
      if (!res.ok) throw new Error(await res.text())
      const json = await res.json()
      setResult(json.data)
    } catch (e: any) {
      setError(e.message ?? 'Failed to fetch comparison data')
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Auto-load defaults
  useEffect(() => { fetchComparison(DEFAULTS) }, []) // eslint-disable-line

  const set = (key: keyof CompareFilters) => (value: string | number) =>
    setFilters(prev => ({ ...prev, [key]: value }))

  const ready = countries.length > 0

  const handleExportExcel = async () => {
    if (!result) return
    setExporting('excel')
    try {
      const res = await fetch('/api/export/excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country:  filters.country1,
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
      a.download = `salaryiq-compare-${filters.country1}-vs-${filters.country2}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(null)
    }
  }

  const handleExportPDF = async () => {
    if (!result) return
    setExporting('pdf')
    try {
      await generatePDF(result.country1, result.history1)
    } finally {
      setExporting(null)
    }
  }

  return (
    <>
      <Navbar
        title="Country Comparison"
        subtitle="Benchmark salaries between two countries side-by-side"
      />

      <div className="pt-16 flex-1">
        <div className="p-6 space-y-4">
          {/* Filter panel */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <GitCompare size={15} className="text-primary-500" />
              <h2 className="text-sm font-semibold text-slate-700">Comparison Filters</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
              <Select
                label="Country 1"
                value={filters.country1}
                onChange={set('country1')}
                disabled={!ready}
                options={countries.map(c => ({
                  value: c.code,
                  label: `${c.flag_emoji} ${c.name}`,
                }))}
              />
              <Select
                label="Country 2"
                value={filters.country2}
                onChange={set('country2')}
                disabled={!ready}
                options={countries.map(c => ({
                  value: c.code,
                  label: `${c.flag_emoji} ${c.name}`,
                }))}
              />
              <Select
                label="Industry"
                value={filters.industry}
                onChange={set('industry')}
                disabled={!ready}
                options={industries.map(i => ({ value: i.code, label: i.name }))}
              />
              <Select
                label="Job Function"
                value={filters.jobFunction}
                onChange={set('jobFunction')}
                disabled={!ready}
                options={functions.map(f => ({ value: f.code, label: f.name }))}
              />
              <Select
                label="Seniority"
                value={filters.seniority}
                onChange={set('seniority')}
                disabled={!ready}
                options={seniorities.map(s => ({ value: s.code, label: s.name }))}
              />
              <Select
                label="Year"
                value={String(filters.year)}
                onChange={(v) => set('year')(Number(v))}
                options={YEARS.map(y => ({ value: String(y), label: String(y) }))}
              />
              <div className="flex flex-col justify-end">
                <Button
                  onClick={() => fetchComparison()}
                  loading={loading}
                  className="w-full"
                  icon={<GitCompare size={14} />}
                >
                  Compare
                </Button>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="card p-4 border-red-200 bg-red-50">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="card p-16">
              <LoadingSpinner size="lg" text="Fetching comparison data..." />
            </div>
          )}

          {/* Results */}
          {result && !loading && (
            <>
              {/* Toolbar */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="text-sm font-semibold text-slate-700">
                  {result.country1.country.flag_emoji} {result.country1.country.name} vs{' '}
                  {result.country2.country.flag_emoji} {result.country2.country.name} ·{' '}
                  {result.country1.industry.name} · {result.country1.job_function.name} ·{' '}
                  {result.country1.seniority_level.name} · {filters.year}
                </div>
                <div className="flex items-center gap-2">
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
                  <Button
                    variant="secondary" size="sm"
                    loading={exporting === 'excel'}
                    onClick={handleExportExcel}
                    icon={<FileSpreadsheet size={14} />}
                  >
                    Excel
                  </Button>
                  <Button
                    variant="secondary" size="sm"
                    loading={exporting === 'pdf'}
                    onClick={handleExportPDF}
                    icon={<FileText size={14} />}
                  >
                    PDF
                  </Button>
                </div>
              </div>

              <ComparisonView result={result} showPPP={showPPP} />
            </>
          )}
        </div>
      </div>
    </>
  )
}
