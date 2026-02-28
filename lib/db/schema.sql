-- =============================================================================
-- Salary Intelligence Platform — PostgreSQL Schema
-- =============================================================================
-- Run: psql $DATABASE_URL -f lib/db/schema.sql
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------------
-- Reference tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS countries (
  id              SERIAL PRIMARY KEY,
  code            CHAR(2)        UNIQUE NOT NULL,   -- ISO 3166-1 alpha-2
  name            VARCHAR(100)   NOT NULL,
  currency_code   CHAR(3)        NOT NULL,
  currency_symbol VARCHAR(10)    NOT NULL,
  region          VARCHAR(60)    NOT NULL,
  sub_region      VARCHAR(60)    NOT NULL,
  ppp_factor      NUMERIC(8,4)   NOT NULL DEFAULT 1.0,
  growth_rate     NUMERIC(6,4)   NOT NULL DEFAULT 0.04,
  flag_emoji      VARCHAR(10),
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS industries (
  id          SERIAL PRIMARY KEY,
  code        VARCHAR(50)  UNIQUE NOT NULL,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  multiplier  NUMERIC(6,4) NOT NULL DEFAULT 1.0,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS job_functions (
  id          SERIAL PRIMARY KEY,
  code        VARCHAR(50)  UNIQUE NOT NULL,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  multiplier  NUMERIC(6,4) NOT NULL DEFAULT 1.0,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS seniority_levels (
  id                 SERIAL PRIMARY KEY,
  code               VARCHAR(30)  UNIQUE NOT NULL,
  name               VARCHAR(60)  NOT NULL,
  years_experience   VARCHAR(30),
  order_rank         SMALLINT     NOT NULL,
  multiplier         NUMERIC(6,4) NOT NULL DEFAULT 1.0,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Exchange rates (refreshed periodically via cron / API sync)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS exchange_rates (
  id              SERIAL PRIMARY KEY,
  currency_code   CHAR(3)        NOT NULL,
  rate_to_usd     NUMERIC(18,8)  NOT NULL,
  effective_date  DATE           NOT NULL,
  source          VARCHAR(100),
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  UNIQUE (currency_code, effective_date)
);

CREATE INDEX IF NOT EXISTS idx_exchange_rates_currency_date
  ON exchange_rates (currency_code, effective_date DESC);

-- ---------------------------------------------------------------------------
-- Core salary data
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS salary_data (
  id                   BIGSERIAL PRIMARY KEY,
  country_id           INTEGER       NOT NULL REFERENCES countries(id),
  industry_id          INTEGER       NOT NULL REFERENCES industries(id),
  job_function_id      INTEGER       NOT NULL REFERENCES job_functions(id),
  seniority_level_id   INTEGER       NOT NULL REFERENCES seniority_levels(id),
  year                 SMALLINT      NOT NULL,
  average_salary_usd   NUMERIC(14,2) NOT NULL,
  median_salary_usd    NUMERIC(14,2) NOT NULL,
  p25_salary_usd       NUMERIC(14,2) NOT NULL,
  p75_salary_usd       NUMERIC(14,2) NOT NULL,
  sample_size          INTEGER       NOT NULL DEFAULT 0,
  data_source          VARCHAR(255),
  confidence           VARCHAR(10)   CHECK (confidence IN ('high','medium','low')),
  created_at           TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

  UNIQUE (country_id, industry_id, job_function_id, seniority_level_id, year)
);

CREATE INDEX IF NOT EXISTS idx_salary_data_lookup
  ON salary_data (country_id, industry_id, job_function_id, seniority_level_id, year);

CREATE INDEX IF NOT EXISTS idx_salary_data_year
  ON salary_data (year);

-- ---------------------------------------------------------------------------
-- PPP data (World Bank WDI — refreshed annually)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS ppp_factors (
  id          SERIAL PRIMARY KEY,
  country_id  INTEGER      NOT NULL REFERENCES countries(id),
  year        SMALLINT     NOT NULL,
  ppp_factor  NUMERIC(8,4) NOT NULL,
  source      VARCHAR(100),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (country_id, year)
);

-- ---------------------------------------------------------------------------
-- Audit / updated_at trigger
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_salary_data_updated_at ON salary_data;
CREATE TRIGGER trg_salary_data_updated_at
  BEFORE UPDATE ON salary_data
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_countries_updated_at ON countries;
CREATE TRIGGER trg_countries_updated_at
  BEFORE UPDATE ON countries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
