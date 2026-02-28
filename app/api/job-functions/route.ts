import { NextResponse } from 'next/server'
import { getJobFunctions } from '@/lib/data/salary-engine'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json({ data: getJobFunctions() })
  } catch (err) {
    console.error('[GET /api/job-functions]', err)
    return NextResponse.json({ error: 'Failed to fetch job functions' }, { status: 500 })
  }
}
