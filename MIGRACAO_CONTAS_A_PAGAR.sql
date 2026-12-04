-- Contas a pagar da Grangelli: persistência na nuvem e integração transacional com o caixa.
create table if not exists public.accounts_payable (
  id uuid primary key default gen_random_uuid(),
  description text not null check (length(trim(description)) > 0),
  supplier text,
  category text not null default 'Outros',
  amount numeric(12,2) not null check (amount > 0),
  due_date date not null,
  notes text,
  status text not null default 'pending' check (status in ('pending','paid')),
  paid_at timestamptz,
  paid_cash_session_id uuid references public.cash_sessions(id) on delete set null,
  cash_movement_id uuid references public.cash_movements(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.accounts_payable enable row level security;
create policy "owner_accounts_payable_only"
on public.accounts_payable for all to authenticated
using ((select auth.jwt() ->> 'email') = 'tiiago.tf07@gmail.com')
with check ((select auth.jwt() ->> 'email') = 'tiiago.tf07@gmail.com');

grant select, insert, update, delete on table public.accounts_payable to authenticated;

alter table public.cash_movements
  add column if not exists payable_id uuid references public.accounts_payable(id) on delete set null;
create index if not exists accounts_payable_due_date_idx on public.accounts_payable(due_date);
create index if not exists cash_movements_payable_id_idx on public.cash_movements(payable_id);

create or replace function public.pay_account_payable(p_payable_id uuid)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  v_account public.accounts_payable%rowtype;
  v_cash public.cash_sessions%rowtype;
  v_movement_id uuid;
begin
  if (select auth.jwt() ->> 'email') <> 'tiiago.tf07@gmail.com' then
    raise exception 'Acesso não autorizado.';
  end if;
  select * into v_account from public.accounts_payable where id = p_payable_id for update;
  if not found then raise exception 'Conta não encontrada.'; end if;
  if v_account.status <> 'pending' then raise exception 'Esta conta já foi paga.'; end if;
  select * into v_cash from public.cash_sessions where status = 'open' order by opened_at desc limit 1 for update;
  if not found then raise exception 'Abra o caixa antes de registrar o pagamento.'; end if;
  insert into public.cash_movements(cash_session_id,movement_type,amount,description,payable_id)
  values(v_cash.id,'out',v_account.amount,'Pagamento de conta: '||v_account.description,v_account.id)
  returning id into v_movement_id;
  update public.accounts_payable
  set status='paid',paid_at=now(),paid_cash_session_id=v_cash.id,cash_movement_id=v_movement_id,updated_at=now()
  where id=v_account.id;
  return v_movement_id;
end;
$$;
grant execute on function public.pay_account_payable(uuid) to authenticated;

create or replace function public.reopen_account_payable(p_payable_id uuid)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  v_account public.accounts_payable%rowtype;
  v_cash public.cash_sessions%rowtype;
  v_movement_id uuid;
begin
  if (select auth.jwt() ->> 'email') <> 'tiiago.tf07@gmail.com' then
    raise exception 'Acesso não autorizado.';
  end if;
  select * into v_account from public.accounts_payable where id = p_payable_id for update;
  if not found then raise exception 'Conta não encontrada.'; end if;
  if v_account.status <> 'paid' then raise exception 'Esta conta já está pendente.'; end if;
  select * into v_cash from public.cash_sessions where status = 'open' order by opened_at desc limit 1 for update;
  if not found then raise exception 'Abra o caixa para registrar o estorno da reabertura.'; end if;
  insert into public.cash_movements(cash_session_id,movement_type,amount,description,payable_id)
  values(v_cash.id,'in',v_account.amount,'Estorno da reabertura da conta: '||v_account.description,v_account.id)
  returning id into v_movement_id;
  update public.accounts_payable
  set status='pending',paid_at=null,paid_cash_session_id=null,cash_movement_id=null,updated_at=now()
  where id=v_account.id;
  return v_movement_id;
end;
$$;
grant execute on function public.reopen_account_payable(uuid) to authenticated;
