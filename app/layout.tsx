import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SalaryIQ — Global Compensation Intelligence',
  description:
    'Benchmark salaries across 46 countries, 12 industries, and 6 seniority levels. Built for HR teams, recruiters, and compensation professionals.',
  keywords: ['salary benchmarking', 'HR analytics', 'compensation intelligence', 'global salary data'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
