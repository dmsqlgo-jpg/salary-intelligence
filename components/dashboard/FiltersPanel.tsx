'use client'

import { useState, useEffect } from 'react'
import { Filter, RefreshCw } from 'lucide-react'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import type { Country, Industry, JobFunction, SeniorityLevel } from '@/types/salary'

export interface FilterValues {
  country: string
  industry: string
  jobFunction: string
  seniority: string
  year: number
}

interface FiltersPanelProps {
  values: FilterValues
  onChange: (values: FilterValues) => void
  onApply: () => void
  loading?: boolean
}

const YEARS = [2025, 2024, 2023, 2022, 2021]

export default function FiltersPanel({ values, onChange, onApply, loading }: FiltersPanelProps) {
  const [countries,   setCountries]   = useState<Country[]>([])
  const [industries,  setIndustries]  = useState<Industry[]>([])
  const [functions,   setFunctions]   = useState<JobFunction[]>([])
  const [seniorities, setSeniorities] = useState<SeniorityLevel[]>([])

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

  const set = (key: keyof FilterValues) => (value: string | number) =>
    onChange({ ...values, [key]: value })

  const ready =
    countries.length > 0 &&
    industries.length > 0 &&
    functions.length > 0 &&
    seniorities.length > 0

  const canApply = values.country && values.industry && values.jobFunction && values.seniority

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Filter size={15} className="text-primary-500" />
        <h2 className="text-sm font-semibold text-slate-700">Filters</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Select
          label="Country"
          value={values.country}
          onChange={set('country')}
          disabled={!ready}
          placeholder="Select country"
          options={countries.map(c => ({
            value: c.code,
            label: `${c.flag_emoji} ${c.name}`,
          }))}
        />

        <Select
          label="Industry"
          value={values.industry}
          onChange={set('industry')}
          disabled={!ready}
          placeholder="Select industry"
          options={industries.map(i => ({ value: i.code, label: i.name }))}
        />

        <Select
          label="Job Function"
          value={values.jobFunction}
          onChange={set('jobFunction')}
          disabled={!ready}
          placeholder="Select function"
          options={functions.map(f => ({ value: f.code, label: f.name }))}
        />

        <Select
          label="Seniority"
          value={values.seniority}
          onChange={set('seniority')}
          disabled={!ready}
          placeholder="Select level"
          options={seniorities.map(s => ({
            value: s.code,
            label: s.name,
            sublabel: s.years_experience,
          }))}
        />

        <Select
          label="Year"
          value={String(values.year)}
          onChange={(v) => set('year')(Number(v))}
          options={YEARS.map(y => ({ value: String(y), label: String(y) }))}
        />

        <div className="flex flex-col justify-end">
          <Button
            onClick={onApply}
            loading={loading}
            disabled={!canApply}
            className="w-full"
            icon={<RefreshCw size={14} />}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  )
}
