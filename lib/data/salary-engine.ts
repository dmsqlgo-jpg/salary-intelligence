/**
 * Salary Engine — deterministic, seed-based mock data generator.
 * Produces realistic salary figures for any combination of
 * country × industry × job function × seniority × year.
 *
 * Designed to be replaced by a real database query (see lib/db/client.ts)
 * when DATA_MODE=database is set in .env.local.
 */

import type {
  Country,
  Industry,
  JobFunction,
  SeniorityLevel,
  SalaryData,
  HistoricalDataPoint,
  SalaryQueryParams,
} from '@/types/salary'
import { COUNTRIES, COUNTRY_BASE_SALARIES, EXCHANGE_RATES } from './countries'
import { INDUSTRIES } from './industries'
import { JOB_FUNCTIONS } from './job-functions'
import { SENIORITY_LEVELS } from './seniority'

const CURRENT_YEAR = 2025
const HISTORY_YEARS = 5

// ---------------------------------------------------------------------------
// Deterministic pseudo-random — same inputs always yield the same output
// ---------------------------------------------------------------------------
function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000
  return x - Math.floor(x)
}

function generateSeed(
  countryCode: string,
  industryCode: string,
  jobCode: string,
  seniorityCode: string,
  year: number
): number {
  let hash = year * 7919
  for (const c of `${countryCode}${industryCode}${jobCode}${seniorityCode}`) {
    hash = (hash * 31 + c.charCodeAt(0)) & 0x7fffffff
  }
  return hash
}

// ---------------------------------------------------------------------------
// Core salary calculation
// ---------------------------------------------------------------------------
function computeSalaryUSD(
  baseSalary: number,
  industryMult: number,
  functionMult: number,
  seniorityMult: number,
  jitter: number // -0.08 … +0.08
): {
  average: number
  median: number
  p25: number
  p75: number
} {
  const raw = baseSalary * industryMult * functionMult * seniorityMult * (1 + jitter)
  const average = Math.round(raw / 100) * 100
  const median  = Math.round(raw * 0.955 / 100) * 100
  const p25     = Math.round(raw * 0.775 / 100) * 100
  const p75     = Math.round(raw * 1.225 / 100) * 100
  return { average, median, p25, p75 }
}

// ---------------------------------------------------------------------------
// Single data point
// ---------------------------------------------------------------------------
export function getSalaryData(params: SalaryQueryParams): SalaryData | null {
  const year = params.year ?? CURRENT_YEAR

  const country      = COUNTRIES.find(c => c.code === params.country_code)
  const industry     = INDUSTRIES.find(i => i.code === params.industry_code)
  const jobFunction  = JOB_FUNCTIONS.find(j => j.code === params.job_function_code)
  const seniority    = SENIORITY_LEVELS.find(s => s.code === params.seniority_code)

  if (!country || !industry || !jobFunction || !seniority) return null

  const baseSalary = COUNTRY_BASE_SALARIES[country.code]
  const seed = generateSeed(country.code, industry.code, jobFunction.code, seniority.code, year)
  const jitter = (seededRandom(seed) - 0.5) * 0.16  // ±8%

  // Apply annual growth: back-calculate from CURRENT_YEAR base
  const yearsBack = CURRENT_YEAR - year
  const growthAdj = Math.pow(1 - (country as any).growth_rate, yearsBack)
  const adjustedBase = baseSalary * growthAdj

  const { average, median, p25, p75 } = computeSalaryUSD(
    adjustedBase,
    industry.multiplier,
    jobFunction.multiplier,
    seniority.multiplier,
    jitter
  )

  const rate = EXCHANGE_RATES[country.currency_code] ?? 1

  const pppAdjusted = Math.round(average / (country.ppp_factor || 1) / 100) * 100

  const sampleSize = Math.round(
    150 + seededRandom(seed + 1) * 850
  )

  const confidence: 'high' | 'medium' | 'low' =
    sampleSize > 500 ? 'high' : sampleSize > 200 ? 'medium' : 'low'

  return {
    country,
    industry,
    job_function: jobFunction,
    seniority_level: seniority,
    year,
    average_salary_usd: average,
    median_salary_usd:  median,
    p25_salary_usd:     p25,
    p75_salary_usd:     p75,
    average_salary_local: Math.round(average * rate),
    median_salary_local:  Math.round(median  * rate),
    p25_salary_local:     Math.round(p25     * rate),
    p75_salary_local:     Math.round(p75     * rate),
    ppp_adjusted_usd:    pppAdjusted,
    exchange_rate:       rate,
    sample_size:         sampleSize,
    data_source:
      'SalaryIQ Mock Dataset v2 · Sources: OECD, ILO, Glassdoor, LinkedIn Salary Insights, Mercer Global Pay Survey',
    confidence,
  }
}

// ---------------------------------------------------------------------------
// Historical series (CURRENT_YEAR - HISTORY_YEARS … CURRENT_YEAR)
// ---------------------------------------------------------------------------
export function getHistoricalData(params: SalaryQueryParams): HistoricalDataPoint[] {
  return Array.from({ length: HISTORY_YEARS + 1 }, (_, i) => {
    const year = CURRENT_YEAR - HISTORY_YEARS + i
    const d = getSalaryData({ ...params, year })
    if (!d) return null
    return {
      year,
      average_salary_usd: d.average_salary_usd,
      median_salary_usd:  d.median_salary_usd,
      p25_salary_usd:     d.p25_salary_usd,
      p75_salary_usd:     d.p75_salary_usd,
    }
  }).filter(Boolean) as HistoricalDataPoint[]
}

// ---------------------------------------------------------------------------
// Reference-data getters (used by /api/countries, etc.)
// ---------------------------------------------------------------------------
export function getCountries(): Country[] {
  return COUNTRIES.map(({ ...rest }) => {
    const c = rest as any
    delete c.base_salary_usd
    return c as Country
  })
}

export function getIndustries(): Industry[] {
  return INDUSTRIES
}

export function getJobFunctions(): JobFunction[] {
  return JOB_FUNCTIONS
}

export function getSeniorityLevels(): SeniorityLevel[] {
  return SENIORITY_LEVELS
}
