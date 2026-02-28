# SalaryIQ — Global Compensation Intelligence Platform

A production-ready HR SaaS dashboard for benchmarking salaries across **46 countries**, **12 industries**, **12 job functions**, and **6 seniority levels**.

Built with **Next.js 14 App Router · TypeScript · Tailwind CSS · Recharts · PostgreSQL**.

---

## Folder Structure

```
salary-intelligence/
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── salaries/route.ts     # GET salary benchmarks
│   │   ├── countries/route.ts    # GET country list
│   │   ├── industries/route.ts   # GET industry list
│   │   ├── job-functions/route.ts
│   │   ├── seniority-levels/route.ts
│   │   ├── compare/route.ts      # GET two-country comparison
│   │   └── export/
│   │       ├── pdf/route.ts      # POST → JSON payload for client PDF
│   │       └── excel/route.ts    # POST → .xlsx download
│   ├── dashboard/
│   │   ├── layout.tsx            # Dashboard shell (sidebar + main)
│   │   └── page.tsx              # Main salary dashboard
│   ├── compare/
│   │   ├── layout.tsx
│   │   └── page.tsx              # Country comparison page
│   ├── layout.tsx                # Root HTML shell
│   ├── page.tsx                  # Redirects → /dashboard
│   └── globals.css               # Tailwind + custom styles
│
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx            # Top navigation bar
│   │   └── Sidebar.tsx           # Left sidebar with nav links
│   ├── ui/
│   │   ├── Button.tsx            # Multi-variant button
│   │   ├── Select.tsx            # Styled native select
│   │   ├── Badge.tsx             # Status badge
│   │   └── LoadingSpinner.tsx
│   ├── dashboard/
│   │   ├── FiltersPanel.tsx      # Country/industry/function/seniority filters
│   │   ├── SalaryCard.tsx        # KPI card (average/median/P25/P75)
│   │   ├── SalaryChart.tsx       # 5-year Recharts line chart
│   │   ├── SalaryRangeBar.tsx    # P25–P75 range visualization
│   │   └── DataSourceInfo.tsx    # Transparency + metadata panel
│   └── compare/
│       └── ComparisonView.tsx    # Full comparison: bar chart, trend, table
│
├── lib/
│   ├── data/
│   │   ├── countries.ts          # 46 country definitions + exchange rates
│   │   ├── industries.ts         # 12 industry definitions + multipliers
│   │   ├── job-functions.ts      # 12 job function definitions + multipliers
│   │   ├── seniority.ts          # 6 seniority level definitions + multipliers
│   │   └── salary-engine.ts      # Deterministic mock salary generator
│   ├── db/
│   │   ├── schema.sql            # Full PostgreSQL schema
│   │   ├── client.ts             # pg Pool connection
│   │   └── seed.ts               # Database seeder script
│   └── utils/
│       ├── format.ts             # USD/currency/percent formatters
│       └── pdf-export.ts         # Client-side jsPDF generator
│
├── types/
│   └── salary.ts                 # All TypeScript interfaces
│
├── .env.local.example            # Environment variable template
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Quick Start (No Database Required)

The app ships with a **built-in mock data engine** — no PostgreSQL needed to run it locally.

```bash
# 1. Clone / enter the project
cd salary-intelligence

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.local.example .env.local
# Leave DATABASE_URL blank — DATA_MODE defaults to "mock"

# 4. Start development server
npm run dev

# 5. Open browser
open http://localhost:3000
```

The app will auto-redirect to `/dashboard` and load salary data for
**United States · Technology · Software Engineering · Senior** as the default view.

---

## API Reference

All endpoints are under `/api/`. No auth required in dev mode.

### `GET /api/salaries`

Returns salary benchmarks for a single combination.

| Query param | Required | Example       |
|-------------|----------|---------------|
| `country`   | ✓        | `US`          |
| `industry`  | ✓        | `tech`        |
| `function`  | ✓        | `engineering` |
| `seniority` | ✓        | `senior`      |
| `year`      |          | `2025`        |

**Response:**
```json
{
  "data": {
    "country": { "name": "United States", "currency_code": "USD", ... },
    "average_salary_usd": 143500,
    "median_salary_usd":  136800,
    "p25_salary_usd":     111200,
    "p75_salary_usd":     175800,
    "ppp_adjusted_usd":   143500,
    "average_salary_local": 143500,
    "sample_size": 612,
    "confidence": "high"
  },
  "history": [
    { "year": 2020, "average_salary_usd": 112000, ... },
    ...
  ]
}
```

### `GET /api/compare`

Returns side-by-side comparison of two countries.

| Query param | Required | Example  |
|-------------|----------|----------|
| `country1`  | ✓        | `US`     |
| `country2`  | ✓        | `IN`     |
| `industry`  | ✓        | `tech`   |
| `function`  | ✓        | `engineering` |
| `seniority` | ✓        | `senior` |
| `year`      |          | `2025`   |

### `POST /api/export/excel`

Body: `{ country, industry, function, seniority, year }`
Returns: `.xlsx` file download.

### `POST /api/export/pdf`

Body: same as Excel.
Returns JSON payload; PDF rendered client-side via jsPDF.

### `GET /api/countries` · `GET /api/industries` · `GET /api/job-functions` · `GET /api/seniority-levels`

Return full reference lists.

---

## Database Setup (Optional — for production)

When you're ready to use real data or persist custom datasets:

```bash
# 1. Set up PostgreSQL and set DATABASE_URL
export DATABASE_URL=postgresql://user:password@localhost:5432/salary_intelligence

# 2. Run schema migration
npm run db:migrate

# 3. Seed with generated mock data (~166,000 records)
npm run db:seed

# 4. Switch to database mode
echo "DATA_MODE=database" >> .env.local
```

Then update the API routes to import from `lib/db/client.ts` instead of the mock engine
(the database uses identical data shapes).

---

## Core Data Model

### Salary Calculation

Each salary is deterministically derived from:

```
salary = country_base_usd
       × industry_multiplier
       × job_function_multiplier
       × seniority_multiplier
       × (1 + jitter[-8%, +8%])
       × growth_factor(year)
```

**Country base salaries (mid-level, USD):** US $95K · CH $118K · GB $82K · SG $78K · DE $75K · AU $72K · IN $18K · VN $12K

**Industry multipliers:** Technology 1.30 · Finance 1.28 · Consulting 1.22 · Healthcare 1.12 · Government 0.82

**Seniority multipliers:** Entry 0.58 · Mid 0.85 · Senior 1.12 · Manager 1.35 · Director 1.72 · Executive 2.45

### PPP Adjustment

`ppp_adjusted = salary_usd / country.ppp_factor`

PPP (Purchasing Power Parity) normalizes salaries for local cost of living.
Source: World Bank ICP (updated annually).

---

## Integrating Real Data Sources

The architecture is designed for easy API integration. Replace `lib/data/salary-engine.ts`
with calls to:

| Source | API | Data |
|--------|-----|------|
| **Payscale** | REST API | Job-level salary distributions |
| **Mercer** | GR Survey API | Executive & management comp |
| **OECD** | SDMX/JSON | National average wage statistics |
| **World Bank** | DataBank API | GDP per capita, PPP factors |
| **ILO** | ILOSTAT API | Industry wage indices |
| **LinkedIn Salary** | Unofficial | Job-title specific benchmarks |

---

## Available Countries (46)

Americas: 🇺🇸 US · 🇨🇦 CA · 🇲🇽 MX · 🇧🇷 BR · 🇦🇷 AR · 🇨🇴 CO · 🇨🇱 CL
Europe: 🇬🇧 GB · 🇩🇪 DE · 🇫🇷 FR · 🇳🇱 NL · 🇨🇭 CH · 🇸🇪 SE · 🇳🇴 NO · 🇩🇰 DK · 🇮🇪 IE · 🇪🇸 ES · 🇮🇹 IT · 🇵🇹 PT · 🇧🇪 BE · 🇦🇹 AT · 🇫🇮 FI · 🇵🇱 PL · 🇨🇿 CZ · 🇷🇴 RO · 🇺🇦 UA
Asia Pacific: 🇯🇵 JP · 🇰🇷 KR · 🇨🇳 CN · 🇮🇳 IN · 🇸🇬 SG · 🇦🇺 AU · 🇳🇿 NZ · 🇭🇰 HK · 🇹🇭 TH · 🇻🇳 VN · 🇵🇭 PH · 🇲🇾 MY · 🇮🇩 ID
Middle East & Africa: 🇦🇪 AE · 🇸🇦 SA · 🇮🇱 IL · 🇿🇦 ZA · 🇳🇬 NG · 🇰🇪 KE · 🇪🇬 EG

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 2 |
| Database | PostgreSQL 15 (via `pg`) |
| PDF Export | jsPDF + jspdf-autotable |
| Excel Export | SheetJS (xlsx) |
| Icons | Lucide React |

---

## Design System

- **Primary color:** Blue 600 (`#2563eb`)
- **Background:** Slate 50 (`#f8fafc`)
- **Cards:** White with `1px` slate-200 border and subtle shadow
- **Font:** Inter (Google Fonts)
- **Sidebar width:** 240px fixed
- **Navbar height:** 64px fixed

---

## Roadmap

- [ ] Real-time exchange rate sync (ExchangeRate-API)
- [ ] User authentication (NextAuth.js)
- [ ] Saved comparisons / bookmarks
- [ ] Email report delivery
- [ ] Regional heatmap visualization
- [ ] Custom salary bands / offer generator
- [ ] Slack / Teams integration for comp alerts
- [ ] Multi-currency display toggle
