begin;

create type public.product_status as enum ('draft', 'published', 'archived');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  description text not null default '' check (char_length(description) <= 5000),
  category text not null check (category in ('Template','E-book','Aset desain','Source code','Software & tools','Lainnya')),
  price integer not null check (price between 1000 and 100000000),
  sale_price integer check (sale_price >= 1000 and sale_price < price),
  commission_percent integer not null default 40 check (commission_percent between 0 and 100),
  status public.product_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_status_updated_idx on public.products (status, updated_at desc);
create index products_updated_idx on public.products (updated_at desc, id);

create function public.set_product_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.set_product_updated_at() from public, anon, authenticated;
create trigger products_updated before update on public.products
for each row execute function public.set_product_updated_at();

alter table public.products enable row level security;
revoke all on table public.products from public, anon, authenticated;
grant select, delete on table public.products to authenticated;
grant insert (name, description, category, price, sale_price, commission_percent, status) on table public.products to authenticated;
grant update (name, description, category, price, sale_price, commission_percent, status) on table public.products to authenticated;

create policy "Admin reads products" on public.products for select to authenticated
using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "Admin creates products" on public.products for insert to authenticated
with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "Admin updates products" on public.products for update to authenticated
using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "Admin deletes drafts" on public.products for delete to authenticated
using (status = 'draft' and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- No public storefront access until the next migration introduces a public catalog.
commit;
