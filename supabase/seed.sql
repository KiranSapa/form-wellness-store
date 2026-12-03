-- Seeds the current catalogue. Stock quantities are placeholders: set real counts in the admin dashboard.
do $$
declare base jsonb; flavs jsonb := '[
  {"slug":"citrus-lime","name":"Citrus Lime","colour":"#5f7d5c","image":null},
  {"slug":"watermelon","name":"Watermelon","colour":"#e2705f","image":null},
  {"slug":"wild-berry","name":"Wild Berry","colour":"#6d3a6c","image":null}]';
  function_variants jsonb; p record;
begin
  for p in select * from (values
    ('form-01','FORM /01','Creatine + Hydration','Creatine and hydration in one daily sachet. Concept formulation pending verification.','30 SINGLE-SERVE SACHETS',10),
    ('form-01-sachets','FORM /01 Sachets','Creatine + Hydration, 10-pack','Ten single-serve sachets of FORM /01 — an easy way to try a flavour. Concept formulation pending verification.','10 SINGLE-SERVE SACHETS',20)
  ) as t(slug,name,descriptor,description,format,sort)
  loop
    select jsonb_agg(jsonb_build_object('flavour', f->>'slug', 'packCode', k.pack, 'sku', upper(p.slug || '-' || (f->>'slug') || '-' || k.pack),
             'price', k.price, 'active', true, 'stock', 100,
             'metadata', jsonb_build_object('label', k.pack || ' servings', 'servings', k.pack::int, 'note', k.note)))
      into function_variants
      from jsonb_array_elements(flavs) f,
           (values ('form-01','30',1499,'1 pouch · 30 sachets'), ('form-01','60',2799,'2 pouches · save ₹199'),
                   ('form-01-sachets','10',549,'10 sachets')) as k(slug,pack,price,note)
      where k.slug = p.slug;
    perform admin_save_product(jsonb_build_object('name', p.name, 'slug', p.slug, 'descriptor', p.descriptor, 'description', p.description,
      'category', 'athlete', 'status', 'available', 'compareAtPrice', null, 'images', '[]'::jsonb,
      'ingredients', '["ELECTROLYTES","CREATINE","TAURINE"]'::jsonb, 'details', jsonb_build_object('format', p.format),
      'active', true, 'sortOrder', p.sort, 'flavours', flavs, 'variants', function_variants));
  end loop;

  for p in select * from (values
    ('form-02','FORM /02','Vitality','men',30), ('form-04','FORM /04','Daily Energy','men',40),
    ('form-03','FORM /03','Cycle Care','women',50), ('form-05','FORM /05','Daily Wellness','women',60)
  ) as t(slug,name,descriptor,category,sort)
  loop
    perform admin_save_product(jsonb_build_object('name', p.name, 'slug', p.slug, 'descriptor', p.descriptor,
      'description', 'Formula in development.', 'category', p.category, 'status', 'coming-soon', 'compareAtPrice', null,
      'images', '[]'::jsonb, 'ingredients', '[]'::jsonb, 'details', '{"format":"FORMAT TO BE CONFIRMED"}'::jsonb,
      'active', true, 'sortOrder', p.sort, 'flavours', '[]'::jsonb, 'variants', '[]'::jsonb));
  end loop;
end $$;
