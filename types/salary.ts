export interface Country {
  id: number
  code: string        // ISO 3166-1 alpha-2
  name: string
  currency_code: string
  currency_symbol: string
  region: string
  sub_region: string
  ppp_factor: number  // Purchasing Power Parity relative to USD
  growth_rate: number // Annual salary growth rate
  flag_emoji: string
}

export interface Industry {
  id: number
  name: string
  code: string
  description: string
  multiplier: number
}

export interface JobFunction {
  id: number
  name: string
  code: string
  description: string
  multiplier: number
}

export interface SeniorityLevel {
  id: number
  name: string
  code: string
  years_experience: string
  order_rank: number
  multiplier: number
}

export interface SalaryData {
  country: Country
  industry: Industry
  job_function: JobFunction
  seniority_level: SeniorityLevel
  year: number
  average_salary_usd: number
  median_salary_usd: number
  p25_salary_usd: number
  p75_salary_usd: number
  average_salary_local: number
  median_salary_local: number
  p25_salary_local: number
  p75_salary_local: number
  ppp_adjusted_usd: number
  exchange_rate: number
  sample_size: number
  data_source: string
  confidence: 'high' | 'medium' | 'low'
}

export interface HistoricalDataPoint {
  year: number
  average_salary_usd: number
  median_salary_usd: number
  p25_salary_usd: number
  p75_salary_usd: number
}

export interface SalaryQueryParams {
  country_code: string
  industry_code: string
  job_function_code: string
  seniority_code: string
  year?: number
  ppp_adjusted?: boolean
}

export interface ComparisonResult {
  country1: SalaryData
  country2: SalaryData
  difference_usd: number
  difference_percent: number
  ppp_difference_usd: number
  ppp_difference_percent: number
  history1: HistoricalDataPoint[]
  history2: HistoricalDataPoint[]
}

export interface ExportPayload {
  salary: SalaryData
  history: HistoricalDataPoint[]
  filters: {
    country: string
    industry: string
    job_function: string
    seniority: string
    year: number
  }
}
