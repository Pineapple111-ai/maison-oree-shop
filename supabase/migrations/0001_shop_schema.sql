-- LUXE SHOP(럭스샵) 쇼핑몰 스키마 (관리자 페이지 1차)
-- 컬럼명은 src/types/models.ts 와 같습니다.

create extension if not exists pgcrypto;

/* ───────── 관리자 ───────── */
create table public.admin_profiles (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'agent' check (role in ('owner', 'manager', 'agent')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_profiles where auth_user_id = auth.uid() and is_active);
$$;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;

/* ───────── 브랜드 / 카테고리 ───────── */
create table public.brands (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  name_ko text not null,
  description text,
  country text,
  logo_url text,
  cover_image_url text,
  is_popular boolean not null default false,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.brand_aliases (
  id text primary key default gen_random_uuid()::text,
  brand_id text not null references public.brands(id) on delete cascade,
  alias text not null
);
create index on public.brand_aliases (brand_id);

create table public.categories (
  id text primary key default gen_random_uuid()::text,
  parent_id text references public.categories(id) on delete cascade,
  slug text not null,
  path text not null unique,
  name text not null,
  name_en text not null default '',
  depth smallint not null default 0 check (depth between 0 and 3),
  gender text check (gender in ('men', 'women', 'unisex')),
  "group" text check ("group" in ('clothing', 'bags', 'shoes', 'accessories')),
  display_order int not null default 0,
  is_active boolean not null default true
);
create index on public.categories (parent_id);

/* ───────── 상품 ───────── */
create table public.products (
  id text primary key default gen_random_uuid()::text,
  code text not null unique,
  brand_id text not null references public.brands(id) on delete restrict,
  name text not null,
  name_en text not null default '',
  slug text not null unique,
  gender text not null check (gender in ('men', 'women', 'unisex')),
  "group" text not null check ("group" in ('clothing', 'bags', 'shoes', 'accessories')),
  primary_category_id text not null references public.categories(id) on delete restrict,
  list_price int not null check (list_price >= 0),
  sale_price int not null check (sale_price >= 0),
  thumbnail_url text not null default '',
  hover_image_url text,
  description text not null default '',
  materials text[] not null default '{}',
  care text,
  tags text[] not null default '{}',
  status text not null default 'on_sale' check (status in ('on_sale', 'sold_out', 'hidden', 'discontinued')),
  is_new boolean not null default false,
  is_best boolean not null default false,
  is_recommended boolean not null default false,
  is_sample boolean not null default false,
  review_count int not null default 0,
  rating_avg real not null default 0,
  sales_count int not null default 0,
  view_count int not null default 0,
  display_order int not null default 0,
  measurements jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products (brand_id);
create index on public.products (primary_category_id);

create table public.product_categories (
  product_id text not null references public.products(id) on delete cascade,
  category_id text not null references public.categories(id) on delete cascade,
  primary key (product_id, category_id)
);
create index on public.product_categories (category_id);

create table public.product_images (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products(id) on delete cascade,
  url text not null,
  alt text not null default '',
  kind text not null default 'gallery' check (kind in ('gallery', 'detail')),
  color_value text,
  display_order int not null default 0
);
create index on public.product_images (product_id);

create table public.product_options (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products(id) on delete cascade,
  name text not null,
  label text not null,
  "values" jsonb not null default '[]',
  display_order int not null default 0
);
create index on public.product_options (product_id);

create table public.product_variants (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products(id) on delete cascade,
  sku text not null,
  options jsonb not null default '{}',
  price_delta int not null default 0,
  stock int not null default 0 check (stock >= 0),
  is_active boolean not null default true
);
create index on public.product_variants (product_id);

/* ───────── 기획전 / 메인 ───────── */
create table public.collections (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  kind text not null default 'exhibition' check (kind in ('system', 'season', 'exhibition')),
  title text not null,
  title_en text not null default '',
  subtitle text,
  description text,
  cover_image_url text,
  rule text not null default 'manual' check (rule in ('manual', 'new', 'best', 'recommended', 'sale', 'unisex')),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  display_order int not null default 0
);

create table public.collection_products (
  collection_id text not null references public.collections(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  display_order int not null default 0,
  primary key (collection_id, product_id)
);
create index on public.collection_products (product_id);

create table public.banners (
  id text primary key default gen_random_uuid()::text,
  placement text not null check (placement in ('notice_bar', 'hero', 'promo')),
  title text not null,
  subtitle text,
  eyebrow text,
  cta_label text,
  link_url text,
  image_url text,
  mobile_image_url text,
  bg_color text,
  note text,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  display_order int not null default 0
);

create table public.homepage_sections (
  id text primary key default gen_random_uuid()::text,
  type text not null,
  title text,
  title_en text,
  subtitle text,
  source jsonb,
  "limit" int not null default 10,
  view_all_url text,
  is_active boolean not null default true,
  display_order int not null default 0
);

/* ───────── 고객센터 / 리뷰 / 문의 ───────── */
create table public.notices (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  body text not null default '',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id text primary key default gen_random_uuid()::text,
  category text not null,
  question text not null,
  answer text not null,
  display_order int not null default 0
);

create table public.reviews (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products(id) on delete cascade,
  user_id text,
  author_masked text not null,
  rating smallint not null check (rating between 1 and 5),
  option_label text not null default '',
  body text not null default '',
  image_urls text[] not null default '{}',
  fit text check (fit in ('small', 'true', 'large')),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.reviews (product_id, created_at desc);

create table public.inquiries (
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('product', 'one_to_one')),
  product_id text references public.products(id) on delete set null,
  user_id text,
  author_masked text not null,
  category text not null default '',
  title text not null,
  body text not null default '',
  is_secret boolean not null default false,
  answer text,
  answered_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.inquiries (product_id);
create index on public.inquiries (user_id);

/* ───────── 주문 ───────── */
create table public.orders (
  id text primary key default gen_random_uuid()::text,
  order_no text not null unique,
  user_id text,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'paid', 'preparing', 'shipping', 'delivered', 'cancelled', 'return_requested', 'returned')),
  orderer_name text not null,
  orderer_phone text not null,
  orderer_email text not null default '',
  recipient text not null,
  recipient_phone text not null,
  zipcode text not null,
  address1 text not null,
  address2 text not null default '',
  delivery_memo text,
  items_amount int not null,
  discount_amount int not null default 0,
  shipping_fee int not null default 0,
  total_amount int not null,
  coupon_id text,
  points_used int not null default 0,
  payment_method text,
  carrier text,
  tracking_no text,
  admin_memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders (user_id);
create index on public.orders (created_at desc);

create table public.order_items (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null,
  variant_id text not null,
  brand_name text not null,
  product_name text not null,
  option_label text not null default '',
  thumbnail_url text not null default '',
  unit_price int not null,
  quantity int not null check (quantity > 0)
);
create index on public.order_items (order_id);

/* ───────── 사이트 설정 (key → JSON) ───────── */
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

/* ───────── updated_at 트리거 ───────── */
create trigger brands_updated before update on public.brands for each row execute function public.set_updated_at();
create trigger products_updated before update on public.products for each row execute function public.set_updated_at();
create trigger orders_updated before update on public.orders for each row execute function public.set_updated_at();
create trigger site_settings_updated before update on public.site_settings for each row execute function public.set_updated_at();

/* ───────── RLS: 관리자만 읽기·쓰기 ─────────
   쇼핑몰 화면은 서버에서 SUPABASE_SECRET_KEY 로 읽으므로 공개(anon) 정책을 두지 않습니다. */
alter table public.admin_profiles enable row level security;
create policy admin_profiles_select_own on public.admin_profiles for select to authenticated using (auth_user_id = (select auth.uid()));

do $$
declare t text;
begin
  foreach t in array array['brands','brand_aliases','categories','products','product_categories','product_images','product_options','product_variants','collections','collection_products','banners','homepage_sections','notices','faqs','reviews','inquiries','orders','order_items','site_settings']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t || '_admin_all', t);
  end loop;
end $$;

/* ───────── 이미지 저장소 (공개 읽기, 관리자만 업로드) ───────── */
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shop', 'shop', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do nothing;

create policy shop_images_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'shop' and (select public.is_admin()));
create policy shop_images_admin_update on storage.objects for update to authenticated using (bucket_id = 'shop' and (select public.is_admin()));
create policy shop_images_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'shop' and (select public.is_admin()));

-- is_admin() 은 로그인한 사용자(정책 평가)만 실행
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
create policy shop_images_admin_select on storage.objects for select to authenticated using (bucket_id = 'shop' and (select public.is_admin()));
