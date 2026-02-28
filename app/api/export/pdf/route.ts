import { NextRequest, NextResponse } from 'next/server'
import { getSalaryData, getHistoricalData } from '@/lib/data/salary-engine'

export const dynamic = 'force-dynamic'

// We generate the PDF data as JSON; the client-side renders it via jsPDF.
// This keeps the route lightweight and avoids server-side canvas dependencies.
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { country, industry, function: fn, seniority, year } = body

  if (!country || !industry || !fn || !seniority) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const params = {
    country_code: country,
    industry_code: industry,
    job_function_code: fn,
    seniority_code: seniority,
    year,
  }

  const salary  = getSalaryData(params)
  const history = getHistoricalData(params)

  if (!salary) {
    return NextResponse.json({ error: 'No data found' }, { status: 404 })
  }

  // Return structured data; client will build PDF
  return NextResponse.json({ salary, history })
}
