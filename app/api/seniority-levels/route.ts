import { NextResponse } from 'next/server'
import { getSeniorityLevels } from '@/lib/data/salary-engine'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json({ data: getSeniorityLevels() })
  } catch (err) {
    console.error('[GET /api/seniority-levels]', err)
    return NextResponse.json({ error: 'Failed to fetch seniority levels' }, { status: 500 })
  }
}
