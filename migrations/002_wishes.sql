create table if not exists new_year_wishes (
  id text primary key,
  naam text not null,
  wens text not null,
  email text,
  voorspelling text,
  publiek boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists new_year_wishes_created_idx on new_year_wishes (created_at desc);
create index if not exists new_year_wishes_public_idx on new_year_wishes (publiek, created_at desc);
