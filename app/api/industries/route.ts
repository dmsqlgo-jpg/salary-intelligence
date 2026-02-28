import { NextResponse } from 'next/server'
import { getIndustries } from '@/lib/data/salary-engine'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json({ data: getIndustries() })
  } catch (err) {
    console.error('[GET /api/industries]', err)
    return NextResponse.json({ error: 'Failed to fetch industries' }, { status: 500 })
  }
}
