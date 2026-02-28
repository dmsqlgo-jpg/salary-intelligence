import { NextResponse } from 'next/server'
import { getCountries } from '@/lib/data/salary-engine'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const countries = getCountries()
    return NextResponse.json({ data: countries })
  } catch (err) {
    console.error('[GET /api/countries]', err)
    return NextResponse.json({ error: 'Failed to fetch countries' }, { status: 500 })
  }
}
