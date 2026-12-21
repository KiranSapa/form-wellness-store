-- PLACEHOLDER products for FORM /01 (performance) and FORM /02 (men's wellness).
-- Optional, run once after seed.sql in the Supabase SQL editor. Every product is created hidden
-- (active = false) with no stock, so nothing reaches shoppers until you replace the [bracketed] text,
-- prices and photos in the admin and switch the product on. Existing products are not touched.
do $$
declare p record; flavs jsonb := '[
  {"slug":"flavour-1","name":"[Flavour 1]","colour":"#8a8d80","image":null},
  {"slug":"flavour-2","name":"[Flavour 2]","colour":"#b9ab95","image":null}]';
  packs jsonb;
begin
  for p in
    select l.line_slug || '-placeholder-' || lower(k.letter) as slug, l.line || ' [Product ' || k.letter || ']' as name,
           l.category, l.sort + k.n as sort
    from (values ('form-01','FORM /01','athlete',20), ('form-02','FORM /02','men',40)) as l(line_slug,line,category,sort),
         (values ('A',1), ('B',2), ('C',3)) as k(letter,n)
    order by 4
  loop
    if exists (select 1 from products where slug = p.slug) then continue; end if;
    select jsonb_agg(jsonb_build_object('flavour', f->>'slug', 'packCode', v.pack, 'sku', upper(p.slug || '-' || (f->>'slug') || '-' || v.pack),
             'price', v.price, 'active', true, 'stock', 0,
             'metadata', jsonb_build_object('label', v.pack || ' servings', 'servings', v.pack::int, 'note', v.note)))
      into packs
      from jsonb_array_elements(flavs) f,
           (values ('30',1499,'[1 pouch · 30 sachets]'), ('60',2799,'[2 pouches · 60 sachets]')) as v(pack,price,note);
    perform admin_save_product(jsonb_build_object('name', p.name, 'slug', p.slug, 'descriptor', '[Short descriptor]',
      'description', '[Placeholder description: one or two sentences on what this product is and who it is for.]',
      'category', p.category, 'status', 'available', 'compareAtPrice', null, 'images', '["/images/placeholder-product.svg"]'::jsonb,
      'ingredients', '["[INGREDIENT 1]","[INGREDIENT 2]","[INGREDIENT 3]"]'::jsonb,
      'details', '{"format":"[30 SINGLE-SERVE SACHETS]"}'::jsonb,
      'active', false, 'sortOrder', p.sort, 'flavours', flavs, 'variants', packs));
  end loop;
end $$;
