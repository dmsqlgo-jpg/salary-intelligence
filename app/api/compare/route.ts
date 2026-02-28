import { NextRequest, NextResponse } from 'next/server'
import { getSalaryData, getHistoricalData } from '@/lib/data/salary-engine'
import type { ComparisonResult } from '@/types/salary'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const country1     = searchParams.get('country1')   ?? ''
  const country2     = searchParams.get('country2')   ?? ''
  const industryCode = searchParams.get('industry')   ?? ''
  const functionCode = searchParams.get('function')   ?? ''
  const seniority    = searchParams.get('seniority')  ?? ''
  const year         = searchParams.get('year') ? Number(searchParams.get('year')) : undefined

  if (!country1 || !country2 || !industryCode || !functionCode || !seniority) {
    return NextResponse.json(
      { error: 'Missing required params: country1, country2, industry, function, seniority' },
      { status: 400 }
    )
  }

  const base = { industry_code: industryCode, job_function_code: functionCode, seniority_code: seniority, year }

  const [d1, d2, h1, h2] = [
    getSalaryData({ ...base, country_code: country1 }),
    getSalaryData({ ...base, country_code: country2 }),
    getHistoricalData({ ...base, country_code: country1 }),
    getHistoricalData({ ...base, country_code: country2 }),
  ]

  if (!d1 || !d2) {
    return NextResponse.json({ error: 'No data for one or both countries' }, { status: 404 })
  }

  const diffUSD  = d1.average_salary_usd - d2.average_salary_usd
  const diffPct  = ((d1.average_salary_usd - d2.average_salary_usd) / d2.average_salary_usd) * 100
  const pppDiff  = d1.ppp_adjusted_usd - d2.ppp_adjusted_usd
  const pppDiffPct = ((d1.ppp_adjusted_usd - d2.ppp_adjusted_usd) / d2.ppp_adjusted_usd) * 100

  const result: ComparisonResult = {
    country1: d1,
    country2: d2,
    difference_usd:        Math.round(diffUSD),
    difference_percent:    Math.round(diffPct * 10) / 10,
    ppp_difference_usd:    Math.round(pppDiff),
    ppp_difference_percent: Math.round(pppDiffPct * 10) / 10,
    history1: h1,
    history2: h2,
  }

  return NextResponse.json({ data: result })
}
