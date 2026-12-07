begin;

alter table public.products add column thumbnail_path text, add column file_path text;
-- Products marked ready before asset support must be reviewed before real publication.
update public.products set status = 'draft' where status = 'published';
alter table public.products add constraint product_publication_requires_assets check (
  status <> 'published' or (thumbnail_path is not null and file_path is not null and char_length(btrim(description)) > 0)
);
grant update (thumbnail_path, file_path) on public.products to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
('product-images','product-images',true,2097152,array['image/jpeg','image/png','image/webp']),
('product-files','product-files',false,6291456,array['application/pdf','application/zip']);

-- Admin can upload immutable, random-name objects to existing draft products.
create policy "Droply admin uploads draft assets" on storage.objects for insert to authenticated
with check (
  bucket_id in ('product-images','product-files')
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  and exists (select 1 from public.products p where p.id::text = split_part(objects.name,'/',1) and p.status = 'draft')
  and ((bucket_id = 'product-images' and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$')
    or (bucket_id = 'product-files' and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(pdf|zip)$'))
);
create policy "Droply admin reads asset objects" on storage.objects for select to authenticated
using (bucket_id in ('product-images','product-files') and exists (
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'
));
-- No client update/delete policies: replacement uses a new key; private assets
-- cannot be fetched by customers until an entitlement policy is implemented.

create function public.validate_product_assets() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if (new.thumbnail_path is distinct from old.thumbnail_path or new.file_path is distinct from old.file_path)
      and (old.status <> 'draft' or new.status <> 'draft') then
      raise exception 'Change assets only on drafts';
    end if;
  end if;
  if new.thumbnail_path is not null and (
    split_part(new.thumbnail_path,'/',1) <> new.id::text or
    not exists(select 1 from storage.objects o where o.bucket_id='product-images' and o.name=new.thumbnail_path)
  ) then raise exception 'Cover object missing'; end if;
  if new.file_path is not null and (
    split_part(new.file_path,'/',1) <> new.id::text or
    not exists(select 1 from storage.objects o where o.bucket_id='product-files' and o.name=new.file_path)
  ) then raise exception 'Private file object missing'; end if;
  return new;
end;
$$;
revoke all on function public.validate_product_assets() from public, anon, authenticated;
create trigger validate_product_assets before insert or update on public.products
for each row execute function public.validate_product_assets();

drop policy "Admin deletes drafts" on public.products;
create policy "Admin deletes empty drafts" on public.products for delete to authenticated
using (status='draft' and thumbnail_path is null and file_path is null and exists (
 select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'
));

-- Public projection deliberately excludes file_path, commission, and draft data.
create function public.published_catalog()
returns table (id uuid, name text, description text, category text, price integer, sale_price integer, thumbnail_path text)
language sql stable security definer set search_path = '' as $$
 select p.id,p.name,p.description,p.category,p.price,p.sale_price,p.thumbnail_path
 from public.products p
 where p.status='published' and p.thumbnail_path is not null and p.file_path is not null
 and exists(select 1 from storage.objects o where o.bucket_id='product-images' and o.name=p.thumbnail_path)
 and exists(select 1 from storage.objects o where o.bucket_id='product-files' and o.name=p.file_path)
 order by p.updated_at desc,p.id
 limit 100;
$$;
revoke all on function public.published_catalog() from public, anon, authenticated;
grant execute on function public.published_catalog() to anon, authenticated;
commit;
