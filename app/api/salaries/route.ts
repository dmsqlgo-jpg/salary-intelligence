import { NextRequest, NextResponse } from 'next/server'
import { getSalaryData, getHistoricalData } from '@/lib/data/salary-engine'
import type { SalaryQueryParams } from '@/types/salary'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const params: SalaryQueryParams = {
    country_code:       searchParams.get('country')   ?? '',
    industry_code:      searchParams.get('industry')  ?? '',
    job_function_code:  searchParams.get('function')  ?? '',
    seniority_code:     searchParams.get('seniority') ?? '',
    year:               searchParams.get('year') ? Number(searchParams.get('year')) : undefined,
  }

  if (!params.country_code || !params.industry_code ||
      !params.job_function_code || !params.seniority_code) {
    return NextResponse.json(
      { error: 'Missing required query params: country, industry, function, seniority' },
      { status: 400 }
    )
  }

  const salary  = getSalaryData(params)
  const history = getHistoricalData(params)

  if (!salary) {
    return NextResponse.json({ error: 'No data found for the given parameters' }, { status: 404 })
  }

  return NextResponse.json({ data: salary, history })
}
