/**
 * Database seeder — populates all reference tables and generates salary data.
 * Run: npm run db:seed
 * Requires DATABASE_URL to be set (see .env.local).
 */
import { getPool } from './client'
import { COUNTRIES, EXCHANGE_RATES } from '../data/countries'
import { INDUSTRIES } from '../data/industries'
import { JOB_FUNCTIONS } from '../data/job-functions'
import { SENIORITY_LEVELS } from '../data/seniority'
import { getSalaryData } from '../data/salary-engine'

const SEED_YEARS = [2021, 2022, 2023, 2024, 2025]

async function seed() {
  const pool = getPool()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // -----------------------------------------------------------------------
    // 1. Countries
    // -----------------------------------------------------------------------
    console.log('Seeding countries...')
    for (const c of COUNTRIES) {
      await client.query(
        `INSERT INTO countries
           (code, name, currency_code, currency_symbol, region, sub_region, ppp_factor, growth_rate, flag_emoji)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (code) DO UPDATE SET
           name=EXCLUDED.name, ppp_factor=EXCLUDED.ppp_factor,
           growth_rate=EXCLUDED.growth_rate, updated_at=NOW()`,
        [c.code, c.name, c.currency_code, c.currency_symbol,
         c.region, c.sub_region, c.ppp_factor, (c as any).growth_rate, c.flag_emoji]
      )
    }

    // -----------------------------------------------------------------------
    // 2. Industries
    // -----------------------------------------------------------------------
    console.log('Seeding industries...')
    for (const i of INDUSTRIES) {
      await client.query(
        `INSERT INTO industries (code, name, description, multiplier)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, multiplier=EXCLUDED.multiplier`,
        [i.code, i.name, i.description, i.multiplier]
      )
    }

    // -----------------------------------------------------------------------
    // 3. Job functions
    // -----------------------------------------------------------------------
    console.log('Seeding job functions...')
    for (const j of JOB_FUNCTIONS) {
      await client.query(
        `INSERT INTO job_functions (code, name, description, multiplier)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, multiplier=EXCLUDED.multiplier`,
        [j.code, j.name, j.description, j.multiplier]
      )
    }

    // -----------------------------------------------------------------------
    // 4. Seniority levels
    // -----------------------------------------------------------------------
    console.log('Seeding seniority levels...')
    for (const s of SENIORITY_LEVELS) {
      await client.query(
        `INSERT INTO seniority_levels (code, name, years_experience, order_rank, multiplier)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, multiplier=EXCLUDED.multiplier`,
        [s.code, s.name, s.years_experience, s.order_rank, s.multiplier]
      )
    }

    // -----------------------------------------------------------------------
    // 5. Exchange rates (latest)
    // -----------------------------------------------------------------------
    console.log('Seeding exchange rates...')
    const today = new Date().toISOString().split('T')[0]
    for (const [code, rate] of Object.entries(EXCHANGE_RATES)) {
      await client.query(
        `INSERT INTO exchange_rates (currency_code, rate_to_usd, effective_date, source)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (currency_code, effective_date) DO UPDATE SET rate_to_usd=EXCLUDED.rate_to_usd`,
        [code, rate, today, 'SalaryIQ Static Seed']
      )
    }

    // -----------------------------------------------------------------------
    // 6. Salary data — all combinations × years
    // -----------------------------------------------------------------------
    console.log('Generating salary data (this may take a moment)...')
    let count = 0

    // Fetch DB IDs for reference tables
    const countryRows  = (await client.query('SELECT id, code FROM countries')).rows
    const industryRows = (await client.query('SELECT id, code FROM industries')).rows
    const jfRows       = (await client.query('SELECT id, code FROM job_functions')).rows
    const slRows       = (await client.query('SELECT id, code FROM seniority_levels')).rows

    const countryId  = Object.fromEntries(countryRows.map((r: any) => [r.code, r.id]))
    const industryId = Object.fromEntries(industryRows.map((r: any) => [r.code, r.id]))
    const jfId       = Object.fromEntries(jfRows.map((r: any) => [r.code, r.id]))
    const slId       = Object.fromEntries(slRows.map((r: any) => [r.code, r.id]))

    for (const country of COUNTRIES) {
      for (const industry of INDUSTRIES) {
        for (const jf of JOB_FUNCTIONS) {
          for (const sl of SENIORITY_LEVELS) {
            for (const year of SEED_YEARS) {
              const data = getSalaryData({
                country_code:       country.code,
                industry_code:      industry.code,
                job_function_code:  jf.code,
                seniority_code:     sl.code,
                year,
              })
              if (!data) continue

              await client.query(
                `INSERT INTO salary_data
                   (country_id, industry_id, job_function_id, seniority_level_id,
                    year, average_salary_usd, median_salary_usd, p25_salary_usd,
                    p75_salary_usd, sample_size, data_source, confidence)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
                 ON CONFLICT (country_id, industry_id, job_function_id, seniority_level_id, year)
                 DO UPDATE SET
                   average_salary_usd=EXCLUDED.average_salary_usd,
                   median_salary_usd=EXCLUDED.median_salary_usd,
                   updated_at=NOW()`,
                [
                  countryId[country.code], industryId[industry.code],
                  jfId[jf.code],           slId[sl.code],
                  year,
                  data.average_salary_usd, data.median_salary_usd,
                  data.p25_salary_usd,     data.p75_salary_usd,
                  data.sample_size,        data.data_source,
                  data.confidence,
                ]
              )
              count++
            }
          }
        }
      }
      process.stdout.write(`  ${country.name} ✓\n`)
    }

    await client.query('COMMIT')
    console.log(`\n✅ Seed complete — ${count.toLocaleString()} salary records inserted.`)
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Seed failed:', err)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

seed()
