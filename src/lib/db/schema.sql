-- Skema PostgreSQL yang disiapkan untuk menggantikan localStorage
-- (src/lib/storage.ts). Belum dieksekusi di mana pun -- ini rancangan
-- untuk fase berikutnya saat backend/DB sungguhan disambungkan.
--
-- Pemetaan ke tipe TypeScript (src/lib/types.ts):
--   report_periods      -> ReportPeriod
--   ad_performance_rows -> RawAdRow (rows di dalam ReportPeriod)
--   team_comments       -> TeamCommentState (per periode-pair)
--   report_findings     -> hasil generateFindings() yang disimpan/di-edit analis

create extension if not exists "pgcrypto";

create table if not exists report_periods (
  id              uuid primary key default gen_random_uuid(),
  label           text not null,                -- contoh: "1-18 Agu 2026"
  date_start      date not null,
  date_end        date not null,
  source_filename text,
  uploaded_by     text,
  created_at      timestamptz not null default now(),
  unique (date_start, date_end)
);

create table if not exists ad_performance_rows (
  id             uuid primary key default gen_random_uuid(),
  period_id      uuid not null references report_periods(id) on delete cascade,
  product_name   text not null,
  impressions    bigint not null default 0,
  clicks         bigint not null default 0,
  spend          numeric(14, 2) not null default 0,
  orders         bigint not null default 0,
  buyers         bigint not null default 0,
  units_sold     bigint not null default 0,
  revenue        numeric(14, 2) not null default 0,
  created_at     timestamptz not null default now()
);

create index if not exists idx_ad_rows_period on ad_performance_rows(period_id);
create index if not exists idx_ad_rows_product on ad_performance_rows(product_name);

-- Satu "report" = perbandingan dua periode (period_a vs period_b).
create table if not exists report_comparisons (
  id           uuid primary key default gen_random_uuid(),
  period_a_id  uuid not null references report_periods(id),
  period_b_id  uuid not null references report_periods(id),
  created_at   timestamptz not null default now(),
  unique (period_a_id, period_b_id)
);

create table if not exists report_findings (
  id             uuid primary key default gen_random_uuid(),
  comparison_id  uuid not null references report_comparisons(id) on delete cascade,
  content        text not null,
  source         text not null default 'auto' check (source in ('auto', 'manual')),
  sort_order     int not null default 0,
  created_at     timestamptz not null default now()
);

create table if not exists team_comments (
  id             uuid primary key default gen_random_uuid(),
  comparison_id  uuid not null references report_comparisons(id) on delete cascade,
  team           text not null check (team in ('mil_digital', 'brand', 'creative')),
  mode           text not null default 'manual' check (mode in ('ai', 'manual')),
  content        text not null,
  author         text,
  updated_at     timestamptz not null default now(),
  unique (comparison_id, team)
);
