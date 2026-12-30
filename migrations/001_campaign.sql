create table if not exists voice_cache (
  cache_key text primary key,
  transcript text not null,
  audio_base64 text,
  mime text,
  created_at timestamptz not null default now()
);

create table if not exists predictions (
  id text primary key,
  naam text not null,
  groep text not null,
  jackpot text not null,
  focus text not null,
  houding text not null,
  teaser text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists campaign_leads (
  id text primary key,
  email text not null,
  naam text,
  groep text,
  jackpot text,
  focus text,
  houding text,
  prediction_id text,
  opt_in boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists campaign_leads_email_idx on campaign_leads (email);

create table if not exists rate_limits (
  bucket text not null,
  ip_hash text not null,
  window_start timestamptz not null,
  hits integer not null,
  primary key (bucket, ip_hash, window_start)
);
