-- NEXUS CAIXA / Grangelli Vidros
-- Execute no Supabase SQL Editor do projeto Grangelli antes de usar "Aprovar".
create table if not exists public.approved_services (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_name text not null,
  customer_cpf text not null,
  customer_address text not null,
  customer_phone text not null,
  service_description text not null,
  items jsonb not null default '[]'::jsonb,
  total numeric(12,2) not null check (total >= 0),
  approved_at timestamptz not null default now(),
  delivery_date date not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.approved_services enable row level security;
drop policy if exists "Owner reads approved services" on public.approved_services;
drop policy if exists "Owner inserts approved services" on public.approved_services;
drop policy if exists "Owner updates approved services" on public.approved_services;
create policy "Owner reads approved services" on public.approved_services
 for select to authenticated
 using ((auth.jwt()->>'email') = 'tiiago.tf07@gmail.com');
create policy "Owner inserts approved services" on public.approved_services
 for insert to authenticated
 with check ((auth.jwt()->>'email') = 'tiiago.tf07@gmail.com' and created_by = auth.uid());
create policy "Owner updates approved services" on public.approved_services
 for update to authenticated
 using ((auth.jwt()->>'email') = 'tiiago.tf07@gmail.com')
 with check ((auth.jwt()->>'email') = 'tiiago.tf07@gmail.com');
grant select, insert, update on public.approved_services to authenticated;
grant usage, select on sequence public.approved_services_order_number_seq to authenticated;
