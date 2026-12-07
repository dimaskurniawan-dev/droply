begin;
create table public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index wishlist_product_idx on public.wishlist_items(product_id);
alter table public.wishlist_items enable row level security;
revoke all on table public.wishlist_items from public, anon, authenticated;
grant select, delete on table public.wishlist_items to authenticated;
grant insert (user_id, product_id) on table public.wishlist_items to authenticated;
create policy "Read own wishlist" on public.wishlist_items for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Save own published products" on public.wishlist_items for insert to authenticated
with check ((select auth.uid()) = user_id and exists (
 select 1 from public.published_catalog() as p where p.id = wishlist_items.product_id
));
create policy "Remove own wishlist" on public.wishlist_items for delete to authenticated
using ((select auth.uid()) = user_id);
commit;
