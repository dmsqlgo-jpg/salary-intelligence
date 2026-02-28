/**
 * Client-side PDF generation using jsPDF.
 * Imported dynamically to avoid SSR issues.
 */
import type { SalaryData, HistoricalDataPoint } from '@/types/salary'
import { formatUSD } from './format'

export async function generatePDF(
  salary: SalaryData,
  history: HistoricalDataPoint[]
): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const autoTable  = (await import('jspdf-autotable')).default

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const margin = 16

  // ── Header band ──────────────────────────────────────────────────────────
  doc.setFillColor(37, 99, 235)     // primary-600
  doc.rect(0, 0, W, 38, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('SalaryIQ', margin, 16)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text('Global Compensation Intelligence Report', margin, 23)

  doc.setFontSize(8)
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}`,
    margin,
    30
  )

  // ── Filters summary ───────────────────────────────────────────────────────
  doc.setTextColor(30, 41, 59)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Report Parameters', margin, 50)

  const filterData = [
    ['Country',      `${salary.country.flag_emoji} ${salary.country.name}`],
    ['Industry',     salary.industry.name],
    ['Job Function', salary.job_function.name],
    ['Seniority',    salary.seniority_level.name],
    ['Year',         String(salary.year)],
  ]

  autoTable(doc, {
    startY: 54,
    body: filterData,
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 2 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 40, textColor: [100, 116, 139] },
      1: { textColor: [15, 23, 42] },
    },
    margin: { left: margin, right: margin },
  })

  // ── Salary summary ────────────────────────────────────────────────────────
  const afterFilters = (doc as any).lastAutoTable.finalY + 8

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Salary Benchmarks (USD)', margin, afterFilters)

  const salaryRows = [
    ['Average Salary',  formatUSD(salary.average_salary_usd),  `${salary.country.currency_symbol}${salary.average_salary_local.toLocaleString()}`],
    ['Median Salary',   formatUSD(salary.median_salary_usd),   `${salary.country.currency_symbol}${salary.median_salary_local.toLocaleString()}`],
    ['25th Percentile', formatUSD(salary.p25_salary_usd),      `${salary.country.currency_symbol}${salary.p25_salary_local.toLocaleString()}`],
    ['75th Percentile', formatUSD(salary.p75_salary_usd),      `${salary.country.currency_symbol}${salary.p75_salary_local.toLocaleString()}`],
    ['PPP-Adjusted',    formatUSD(salary.ppp_adjusted_usd),    '—'],
  ]

  autoTable(doc, {
    startY: afterFilters + 4,
    head: [['Metric', 'USD (Nominal)', `Local (${salary.country.currency_code})`]],
    body: salaryRows,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], fontSize: 9, fontStyle: 'bold' },
    styles: { fontSize: 9 },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    margin: { left: margin, right: margin },
  })

  // ── Historical trend ───────────────────────────────────────────────────────
  const afterSalary = (doc as any).lastAutoTable.finalY + 8

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('5-Year Historical Trend', margin, afterSalary)

  const histRows = history.map(h => [
    String(h.year),
    formatUSD(h.average_salary_usd),
    formatUSD(h.median_salary_usd),
    formatUSD(h.p25_salary_usd),
    formatUSD(h.p75_salary_usd),
  ])

  autoTable(doc, {
    startY: afterSalary + 4,
    head: [['Year', 'Average', 'Median', 'P25', 'P75']],
    body: histRows,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], fontSize: 9, fontStyle: 'bold' },
    styles: { fontSize: 9 },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    margin: { left: margin, right: margin },
  })

  // ── Metadata & disclaimer ─────────────────────────────────────────────────
  const afterHist = (doc as any).lastAutoTable.finalY + 8

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('Metadata', margin, afterHist)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text([
    `Sample Size: ${salary.sample_size.toLocaleString()} · Confidence: ${salary.confidence}`,
    `Exchange Rate: 1 USD = ${salary.exchange_rate} ${salary.country.currency_code} · PPP Factor: ${salary.country.ppp_factor}`,
    `Sources: ${salary.data_source}`,
    '',
    'Disclaimer: Salary data represents estimates based on aggregated survey and market data.',
    'Figures are gross annual compensation before local taxes. Always consult official sources',
    'before making compensation decisions.',
  ], margin, afterHist + 5)

  // ── Footer ────────────────────────────────────────────────────────────────
  const pageHeight = doc.internal.pageSize.getHeight()
  doc.setFillColor(248, 250, 252)
  doc.rect(0, pageHeight - 12, W, 12, 'F')
  doc.setTextColor(148, 163, 184)
  doc.setFontSize(7)
  doc.text('SalaryIQ · Global Compensation Intelligence Platform', margin, pageHeight - 4)
  doc.text('Confidential — For Internal HR Use Only', W - margin, pageHeight - 4, { align: 'right' })

  doc.save(
    `salaryiq-${salary.country.code}-${salary.job_function.code}-${salary.seniority_level.code}.pdf`
  )
}
