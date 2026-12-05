create table if not exists public.instagram_connection (
  id smallint primary key check (id = 1),
  instagram_user_id text not null,
  username text not null,
  encrypted_token text not null,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.instagram_imports (
  id uuid primary key default gen_random_uuid(),
  media_id text not null unique,
  caption text not null default '',
  media_type text not null,
  media_url text,
  thumbnail_url text,
  permalink text not null,
  published_at timestamptz not null,
  children jsonb not null default '[]'::jsonb,
  status text not null default 'available'
    check (status in ('available', 'draft', 'published')),
  product_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists instagram_imports_status_published_at_idx
  on public.instagram_imports (status, published_at desc);

create unique index if not exists instagram_imports_published_slug_idx
  on public.instagram_imports ((product_json ->> 'slug'))
  where status = 'published';

alter table public.instagram_connection enable row level security;
alter table public.instagram_imports enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'instagram-products',
  'instagram-products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view published product images"
  on storage.objects for select
  using (bucket_id = 'instagram-products');
