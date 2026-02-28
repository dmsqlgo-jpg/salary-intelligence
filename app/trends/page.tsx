import { redirect } from 'next/navigation'

// Redirect to dashboard for now — Trends page is a planned feature
export default function TrendsPage() {
  redirect('/dashboard')
}
