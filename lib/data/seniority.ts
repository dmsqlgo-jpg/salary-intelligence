import type { SeniorityLevel } from '@/types/salary'

export const SENIORITY_LEVELS: SeniorityLevel[] = [
  {
    id: 1,
    name: 'Entry Level',
    code: 'entry',
    years_experience: '0–2 years',
    order_rank: 1,
    multiplier: 0.58,
  },
  {
    id: 2,
    name: 'Mid Level',
    code: 'mid',
    years_experience: '3–5 years',
    order_rank: 2,
    multiplier: 0.85,
  },
  {
    id: 3,
    name: 'Senior',
    code: 'senior',
    years_experience: '6–9 years',
    order_rank: 3,
    multiplier: 1.12,
  },
  {
    id: 4,
    name: 'Manager',
    code: 'manager',
    years_experience: '8–12 years',
    order_rank: 4,
    multiplier: 1.35,
  },
  {
    id: 5,
    name: 'Director',
    code: 'director',
    years_experience: '12–18 years',
    order_rank: 5,
    multiplier: 1.72,
  },
  {
    id: 6,
    name: 'Executive / C-Suite',
    code: 'executive',
    years_experience: '15+ years',
    order_rank: 6,
    multiplier: 2.45,
  },
]
