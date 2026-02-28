import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import { getSalaryData, getHistoricalData } from '@/lib/data/salary-engine'

export const dynamic = 'force-dynamic'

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

  const workbook = XLSX.utils.book_new()

  // Sheet 1: Summary
  const summaryData = [
    ['SalaryIQ — Compensation Intelligence Report'],
    ['Generated:', new Date().toLocaleDateString('en-US', { dateStyle: 'long' })],
    [],
    ['FILTERS'],
    ['Country',         salary.country.name],
    ['Industry',        salary.industry.name],
    ['Job Function',    salary.job_function.name],
    ['Seniority',       salary.seniority_level.name],
    ['Year',            salary.year],
    [],
    ['SALARY DATA (USD)'],
    ['Metric',          'USD',                          'Local Currency'],
    ['Average Salary',  salary.average_salary_usd,      `${salary.country.currency_symbol}${salary.average_salary_local.toLocaleString()}`],
    ['Median Salary',   salary.median_salary_usd,       `${salary.country.currency_symbol}${salary.median_salary_local.toLocaleString()}`],
    ['25th Percentile', salary.p25_salary_usd,          `${salary.country.currency_symbol}${salary.p25_salary_local.toLocaleString()}`],
    ['75th Percentile', salary.p75_salary_usd,          `${salary.country.currency_symbol}${salary.p75_salary_local.toLocaleString()}`],
    ['PPP-Adjusted',    salary.ppp_adjusted_usd,        '—'],
    [],
    ['METADATA'],
    ['Sample Size',     salary.sample_size],
    ['Data Confidence', salary.confidence],
    ['Exchange Rate',   `1 USD = ${salary.exchange_rate} ${salary.country.currency_code}`],
    ['PPP Factor',      salary.country.ppp_factor],
    ['Data Source',     salary.data_source],
  ]
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
  summarySheet['!cols'] = [{ wch: 22 }, { wch: 18 }, { wch: 22 }]
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary')

  // Sheet 2: Historical trend
  const histHeader = ['Year', 'Average (USD)', 'Median (USD)', 'P25 (USD)', 'P75 (USD)']
  const histRows = history.map(h => [
    h.year,
    h.average_salary_usd,
    h.median_salary_usd,
    h.p25_salary_usd,
    h.p75_salary_usd,
  ])
  const histSheet = XLSX.utils.aoa_to_sheet([histHeader, ...histRows])
  histSheet['!cols'] = [{ wch: 8 }, { wch: 15 }, { wch: 14 }, { wch: 12 }, { wch: 12 }]
  XLSX.utils.book_append_sheet(workbook, histSheet, '5-Year Trend')

  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

  return new NextResponse(buffer, {
    headers: {
      'Content-Type':        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="salaryiq-${country}-${fn}-${seniority}.xlsx"`,
    },
  })
}
