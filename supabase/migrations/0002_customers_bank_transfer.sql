-- 회원(고객) 기능 + 무통장입금
-- 쇼핑몰 화면은 서버에서 SUPABASE_SECRET_KEY 로 읽고 쓰므로, 고객용 공개 정책은 두지 않고 관리자 정책만 둡니다.

/* ───────── 회원 프로필 (Supabase Auth 사용자 1:1) ───────── */
create table public.customer_profiles (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  marketing_opt_in boolean not null default false,
  agreed_terms_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger customer_profiles_updated before update on public.customer_profiles for each row execute function public.set_updated_at();

/* ───────── 회원 배송지 ───────── */
create table public.customer_addresses (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default '',
  recipient text not null,
  phone text not null,
  zipcode text not null,
  address1 text not null,
  address2 text not null default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.customer_addresses (user_id);

alter table public.customer_profiles enable row level security;
alter table public.customer_addresses enable row level security;
create policy customer_profiles_admin_all on public.customer_profiles for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy customer_addresses_admin_all on public.customer_addresses for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

/* 쇼핑몰 회원가입(signup_source = 'shop')이면 프로필을 자동으로 만듭니다 */
create or replace function public.handle_new_customer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.raw_user_meta_data->>'signup_source', '') = 'shop' then
    insert into public.customer_profiles (auth_user_id, name, phone, marketing_opt_in, agreed_terms_at)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'name', ''),
      coalesce(new.raw_user_meta_data->>'phone', ''),
      coalesce((new.raw_user_meta_data->>'marketing')::boolean, false),
      now()
    )
    on conflict (auth_user_id) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_customer() from public, anon, authenticated;
create trigger on_auth_user_created_customer after insert on auth.users for each row execute function public.handle_new_customer();

/* ───────── 주문: 무통장입금 정보 ───────── */
alter table public.orders add column depositor_name text;
alter table public.orders add column payment_due_at timestamptz;
