import type { Country } from '@/types/salary'

// Base annual salary in USD for a "mid-level engineer" in each country.
// All other values are derived from this via multipliers.
export const COUNTRIES: Country[] = [
  // North America
  { id: 1,  code: 'US', name: 'United States',    currency_code: 'USD', currency_symbol: '$',   region: 'Americas',       sub_region: 'North America',   ppp_factor: 1.00, growth_rate: 0.052, flag_emoji: '🇺🇸', base_salary_usd: 95000  } as any,
  { id: 2,  code: 'CA', name: 'Canada',            currency_code: 'CAD', currency_symbol: 'C$',  region: 'Americas',       sub_region: 'North America',   ppp_factor: 0.82, growth_rate: 0.042, flag_emoji: '🇨🇦', base_salary_usd: 72000  } as any,
  { id: 3,  code: 'MX', name: 'Mexico',            currency_code: 'MXN', currency_symbol: '$',   region: 'Americas',       sub_region: 'North America',   ppp_factor: 0.44, growth_rate: 0.068, flag_emoji: '🇲🇽', base_salary_usd: 22000  } as any,

  // South America
  { id: 4,  code: 'BR', name: 'Brazil',            currency_code: 'BRL', currency_symbol: 'R$',  region: 'Americas',       sub_region: 'South America',   ppp_factor: 0.38, growth_rate: 0.065, flag_emoji: '🇧🇷', base_salary_usd: 24000  } as any,
  { id: 5,  code: 'AR', name: 'Argentina',         currency_code: 'ARS', currency_symbol: '$',   region: 'Americas',       sub_region: 'South America',   ppp_factor: 0.29, growth_rate: 0.055, flag_emoji: '🇦🇷', base_salary_usd: 18000  } as any,
  { id: 6,  code: 'CO', name: 'Colombia',          currency_code: 'COP', currency_symbol: '$',   region: 'Americas',       sub_region: 'South America',   ppp_factor: 0.33, growth_rate: 0.060, flag_emoji: '🇨🇴', base_salary_usd: 16000  } as any,
  { id: 7,  code: 'CL', name: 'Chile',             currency_code: 'CLP', currency_symbol: '$',   region: 'Americas',       sub_region: 'South America',   ppp_factor: 0.37, growth_rate: 0.055, flag_emoji: '🇨🇱', base_salary_usd: 20000  } as any,

  // Western Europe
  { id: 8,  code: 'GB', name: 'United Kingdom',   currency_code: 'GBP', currency_symbol: '£',   region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.78, growth_rate: 0.038, flag_emoji: '🇬🇧', base_salary_usd: 82000  } as any,
  { id: 9,  code: 'DE', name: 'Germany',           currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.75, growth_rate: 0.032, flag_emoji: '🇩🇪', base_salary_usd: 75000  } as any,
  { id: 10, code: 'FR', name: 'France',            currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.72, growth_rate: 0.028, flag_emoji: '🇫🇷', base_salary_usd: 62000  } as any,
  { id: 11, code: 'NL', name: 'Netherlands',       currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.77, growth_rate: 0.035, flag_emoji: '🇳🇱', base_salary_usd: 72000  } as any,
  { id: 12, code: 'CH', name: 'Switzerland',       currency_code: 'CHF', currency_symbol: 'Fr.', region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.63, growth_rate: 0.025, flag_emoji: '🇨🇭', base_salary_usd: 118000 } as any,
  { id: 13, code: 'SE', name: 'Sweden',            currency_code: 'SEK', currency_symbol: 'kr',  region: 'Europe',         sub_region: 'Northern Europe', ppp_factor: 0.73, growth_rate: 0.030, flag_emoji: '🇸🇪', base_salary_usd: 68000  } as any,
  { id: 14, code: 'NO', name: 'Norway',            currency_code: 'NOK', currency_symbol: 'kr',  region: 'Europe',         sub_region: 'Northern Europe', ppp_factor: 0.68, growth_rate: 0.028, flag_emoji: '🇳🇴', base_salary_usd: 74000  } as any,
  { id: 15, code: 'DK', name: 'Denmark',           currency_code: 'DKK', currency_symbol: 'kr',  region: 'Europe',         sub_region: 'Northern Europe', ppp_factor: 0.70, growth_rate: 0.028, flag_emoji: '🇩🇰', base_salary_usd: 70000  } as any,
  { id: 16, code: 'IE', name: 'Ireland',           currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.72, growth_rate: 0.040, flag_emoji: '🇮🇪', base_salary_usd: 72000  } as any,
  { id: 17, code: 'ES', name: 'Spain',             currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Southern Europe', ppp_factor: 0.64, growth_rate: 0.030, flag_emoji: '🇪🇸', base_salary_usd: 42000  } as any,
  { id: 18, code: 'IT', name: 'Italy',             currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Southern Europe', ppp_factor: 0.65, growth_rate: 0.025, flag_emoji: '🇮🇹', base_salary_usd: 38000  } as any,
  { id: 19, code: 'PT', name: 'Portugal',          currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Southern Europe', ppp_factor: 0.58, growth_rate: 0.030, flag_emoji: '🇵🇹', base_salary_usd: 30000  } as any,
  { id: 20, code: 'BE', name: 'Belgium',           currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.74, growth_rate: 0.028, flag_emoji: '🇧🇪', base_salary_usd: 63000  } as any,
  { id: 21, code: 'AT', name: 'Austria',           currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Western Europe',  ppp_factor: 0.73, growth_rate: 0.028, flag_emoji: '🇦🇹', base_salary_usd: 65000  } as any,
  { id: 22, code: 'FI', name: 'Finland',           currency_code: 'EUR', currency_symbol: '€',   region: 'Europe',         sub_region: 'Northern Europe', ppp_factor: 0.72, growth_rate: 0.028, flag_emoji: '🇫🇮', base_salary_usd: 62000  } as any,

  // Eastern Europe
  { id: 23, code: 'PL', name: 'Poland',            currency_code: 'PLN', currency_symbol: 'zł',  region: 'Europe',         sub_region: 'Eastern Europe',  ppp_factor: 0.51, growth_rate: 0.068, flag_emoji: '🇵🇱', base_salary_usd: 32000  } as any,
  { id: 24, code: 'CZ', name: 'Czech Republic',    currency_code: 'CZK', currency_symbol: 'Kč',  region: 'Europe',         sub_region: 'Eastern Europe',  ppp_factor: 0.49, growth_rate: 0.058, flag_emoji: '🇨🇿', base_salary_usd: 28000  } as any,
  { id: 25, code: 'RO', name: 'Romania',           currency_code: 'RON', currency_symbol: 'lei', region: 'Europe',         sub_region: 'Eastern Europe',  ppp_factor: 0.44, growth_rate: 0.072, flag_emoji: '🇷🇴', base_salary_usd: 22000  } as any,
  { id: 26, code: 'UA', name: 'Ukraine',           currency_code: 'UAH', currency_symbol: '₴',   region: 'Europe',         sub_region: 'Eastern Europe',  ppp_factor: 0.31, growth_rate: 0.045, flag_emoji: '🇺🇦', base_salary_usd: 16000  } as any,

  // Asia Pacific
  { id: 27, code: 'JP', name: 'Japan',             currency_code: 'JPY', currency_symbol: '¥',   region: 'Asia Pacific',   sub_region: 'East Asia',       ppp_factor: 0.62, growth_rate: 0.020, flag_emoji: '🇯🇵', base_salary_usd: 52000  } as any,
  { id: 28, code: 'KR', name: 'South Korea',       currency_code: 'KRW', currency_symbol: '₩',   region: 'Asia Pacific',   sub_region: 'East Asia',       ppp_factor: 0.61, growth_rate: 0.038, flag_emoji: '🇰🇷', base_salary_usd: 46000  } as any,
  { id: 29, code: 'CN', name: 'China',             currency_code: 'CNY', currency_symbol: '¥',   region: 'Asia Pacific',   sub_region: 'East Asia',       ppp_factor: 0.55, growth_rate: 0.082, flag_emoji: '🇨🇳', base_salary_usd: 28000  } as any,
  { id: 30, code: 'IN', name: 'India',             currency_code: 'INR', currency_symbol: '₹',   region: 'Asia Pacific',   sub_region: 'South Asia',      ppp_factor: 0.29, growth_rate: 0.110, flag_emoji: '🇮🇳', base_salary_usd: 18000  } as any,
  { id: 31, code: 'SG', name: 'Singapore',         currency_code: 'SGD', currency_symbol: 'S$',  region: 'Asia Pacific',   sub_region: 'Southeast Asia',  ppp_factor: 0.70, growth_rate: 0.048, flag_emoji: '🇸🇬', base_salary_usd: 78000  } as any,
  { id: 32, code: 'AU', name: 'Australia',         currency_code: 'AUD', currency_symbol: 'A$',  region: 'Asia Pacific',   sub_region: 'Oceania',         ppp_factor: 0.75, growth_rate: 0.038, flag_emoji: '🇦🇺', base_salary_usd: 72000  } as any,
  { id: 33, code: 'NZ', name: 'New Zealand',       currency_code: 'NZD', currency_symbol: 'NZ$', region: 'Asia Pacific',   sub_region: 'Oceania',         ppp_factor: 0.70, growth_rate: 0.035, flag_emoji: '🇳🇿', base_salary_usd: 60000  } as any,
  { id: 34, code: 'HK', name: 'Hong Kong',         currency_code: 'HKD', currency_symbol: 'HK$', region: 'Asia Pacific',   sub_region: 'East Asia',       ppp_factor: 0.65, growth_rate: 0.030, flag_emoji: '🇭🇰', base_salary_usd: 65000  } as any,
  { id: 35, code: 'TH', name: 'Thailand',          currency_code: 'THB', currency_symbol: '฿',   region: 'Asia Pacific',   sub_region: 'Southeast Asia',  ppp_factor: 0.35, growth_rate: 0.058, flag_emoji: '🇹🇭', base_salary_usd: 16000  } as any,
  { id: 36, code: 'VN', name: 'Vietnam',           currency_code: 'VND', currency_symbol: '₫',   region: 'Asia Pacific',   sub_region: 'Southeast Asia',  ppp_factor: 0.30, growth_rate: 0.085, flag_emoji: '🇻🇳', base_salary_usd: 12000  } as any,
  { id: 37, code: 'PH', name: 'Philippines',       currency_code: 'PHP', currency_symbol: '₱',   region: 'Asia Pacific',   sub_region: 'Southeast Asia',  ppp_factor: 0.31, growth_rate: 0.072, flag_emoji: '🇵🇭', base_salary_usd: 12000  } as any,
  { id: 38, code: 'MY', name: 'Malaysia',          currency_code: 'MYR', currency_symbol: 'RM',  region: 'Asia Pacific',   sub_region: 'Southeast Asia',  ppp_factor: 0.38, growth_rate: 0.065, flag_emoji: '🇲🇾', base_salary_usd: 22000  } as any,
  { id: 39, code: 'ID', name: 'Indonesia',         currency_code: 'IDR', currency_symbol: 'Rp',  region: 'Asia Pacific',   sub_region: 'Southeast Asia',  ppp_factor: 0.33, growth_rate: 0.070, flag_emoji: '🇮🇩', base_salary_usd: 14000  } as any,

  // Middle East & Africa
  { id: 40, code: 'AE', name: 'UAE',               currency_code: 'AED', currency_symbol: 'AED', region: 'Middle East',    sub_region: 'Gulf',            ppp_factor: 0.62, growth_rate: 0.040, flag_emoji: '🇦🇪', base_salary_usd: 70000  } as any,
  { id: 41, code: 'SA', name: 'Saudi Arabia',      currency_code: 'SAR', currency_symbol: '﷼',   region: 'Middle East',    sub_region: 'Gulf',            ppp_factor: 0.55, growth_rate: 0.038, flag_emoji: '🇸🇦', base_salary_usd: 58000  } as any,
  { id: 42, code: 'IL', name: 'Israel',            currency_code: 'ILS', currency_symbol: '₪',   region: 'Middle East',    sub_region: 'Levant',          ppp_factor: 0.69, growth_rate: 0.042, flag_emoji: '🇮🇱', base_salary_usd: 72000  } as any,
  { id: 43, code: 'ZA', name: 'South Africa',      currency_code: 'ZAR', currency_symbol: 'R',   region: 'Africa',         sub_region: 'Southern Africa', ppp_factor: 0.36, growth_rate: 0.048, flag_emoji: '🇿🇦', base_salary_usd: 22000  } as any,
  { id: 44, code: 'NG', name: 'Nigeria',           currency_code: 'NGN', currency_symbol: '₦',   region: 'Africa',         sub_region: 'West Africa',     ppp_factor: 0.24, growth_rate: 0.055, flag_emoji: '🇳🇬', base_salary_usd: 10000  } as any,
  { id: 45, code: 'KE', name: 'Kenya',             currency_code: 'KES', currency_symbol: 'KSh', region: 'Africa',         sub_region: 'East Africa',     ppp_factor: 0.27, growth_rate: 0.062, flag_emoji: '🇰🇪', base_salary_usd: 12000  } as any,
  { id: 46, code: 'EG', name: 'Egypt',             currency_code: 'EGP', currency_symbol: 'E£',  region: 'Africa',         sub_region: 'North Africa',    ppp_factor: 0.28, growth_rate: 0.060, flag_emoji: '🇪🇬', base_salary_usd: 10000  } as any,
]

export const COUNTRY_BASE_SALARIES: Record<string, number> = Object.fromEntries(
  COUNTRIES.map(c => [c.code, (c as any).base_salary_usd])
)

// Static exchange rates (USD = 1). Update periodically or integrate live API.
export const EXCHANGE_RATES: Record<string, number> = {
  USD: 1.000,
  CAD: 1.360,
  MXN: 17.12,
  BRL: 4.970,
  ARS: 870.0,
  COP: 3900.0,
  CLP: 930.0,
  GBP: 0.790,
  EUR: 0.920,
  CHF: 0.900,
  SEK: 10.42,
  NOK: 10.58,
  DKK: 6.880,
  PLN: 3.980,
  CZK: 22.80,
  RON: 4.580,
  UAH: 39.50,
  JPY: 149.50,
  KRW: 1340.0,
  CNY: 7.240,
  INR: 83.20,
  SGD: 1.350,
  AUD: 1.530,
  NZD: 1.630,
  HKD: 7.820,
  THB: 35.10,
  VND: 24500.0,
  PHP: 56.30,
  MYR: 4.720,
  IDR: 15800.0,
  AED: 3.670,
  SAR: 3.750,
  ILS: 3.700,
  ZAR: 18.80,
  NGN: 1450.0,
  KES: 129.0,
  EGP: 30.90,
}
