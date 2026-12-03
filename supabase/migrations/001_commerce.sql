-- FORM commerce schema. All money values are whole rupees (INR); product prices include GST.
-- Access model: the browser never talks to the database. Only the Cloudflare Worker does, using
-- the service-role key. RLS is enabled with no policies and function access is revoked from
-- anon/authenticated, so the public Supabase keys can read and write nothing.

create table customers (
  auth_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  created_at timestamptz not null default now()
);

create table admin_users (
  auth_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'staff' check (role in ('admin','staff')),
  created_at timestamptz not null default now()
);

create table store_settings (
  id boolean primary key default true check (id),
  standard_shipping int not null default 79 check (standard_shipping >= 0),
  express_shipping int not null default 149 check (express_shipping >= 0),
  free_shipping_threshold int not null default 999 check (free_shipping_threshold >= 0),
  gst_rate numeric(5,2) not null default 18 check (gst_rate >= 0),
  low_stock_threshold int not null default 10 check (low_stock_threshold >= 0)
);
insert into store_settings default values;

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  descriptor text not null default '',
  description text not null default '',
  category text not null check (category in ('athlete','men','women')),
  status text not null default 'available' check (status in ('available','coming-soon')),
  price int check (price > 0),
  compare_at_price int check (compare_at_price > 0),
  images text[] not null default '{}',
  ingredients text[] not null default '{}',
  details jsonb not null default '{}',
  active boolean not null default true,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

create table flavours (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  colour text not null default '#5f7d5c' check (colour ~ '^#[0-9a-fA-F]{6}$'),
  image text,
  sort_order int not null default 0,
  unique (product_id, slug)
);

create table variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  flavour_id uuid not null references flavours(id) on delete cascade,
  pack_code text not null,
  sku text not null unique,
  price int not null check (price > 0),
  active boolean not null default true,
  metadata jsonb not null default '{}',
  unique (flavour_id, pack_code)
);

create table inventory (
  variant_id uuid primary key references variants(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  stock int not null default 0 check (stock >= 0),
  reserved int not null default 0 check (reserved >= 0 and reserved <= stock)
);

create table coupons (
  code text primary key check (code ~ '^[A-Z0-9_-]{3,32}$'),
  discount_type text not null check (discount_type in ('percent','fixed')),
  discount_value int not null check (discount_value > 0),
  min_subtotal int not null default 0 check (min_subtotal >= 0),
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (discount_type <> 'percent' or discount_value <= 90)
);

-- Reserved for signed-in carts. The storefront currently keeps guest carts in the browser.
create table carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references customers(auth_id) on delete cascade,
  updated_at timestamptz not null default now()
);
create table cart_items (
  cart_id uuid not null references carts(id) on delete cascade,
  variant_id uuid not null references variants(id) on delete cascade,
  quantity int not null check (quantity between 1 and 10),
  price_snapshot int not null,
  primary key (cart_id, variant_id)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  access_token uuid not null default gen_random_uuid(),
  user_id uuid references customers(auth_id) on delete set null,
  guest_ref text,
  email text not null,
  phone text not null,
  customer_name text not null,
  shipping_address jsonb not null,
  delivery_method text not null check (delivery_method in ('standard','express')),
  payment_method text not null check (payment_method in ('upi','card','netbanking')),
  subtotal int not null,
  discount int not null default 0,
  shipping int not null,
  tax int not null,
  total int not null check (total > 0),
  coupon_code text,
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed')),
  fulfilment_status text not null default 'unfulfilled'
    check (fulfilment_status in ('unfulfilled','packed','shipped','delivered','cancelled')),
  gateway_order_id text unique,
  gateway_payment_id text,
  reservation_active boolean not null default true,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index orders_created_idx on orders (created_at desc);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  variant_id uuid references variants(id) on delete set null,
  product_name text not null,
  flavour_name text not null,
  pack_label text not null,
  sku text not null,
  unit_price int not null,
  quantity int not null check (quantity between 1 and 10)
);
create index order_items_order_idx on order_items (order_id);

-- ---------------------------------------------------------------- auth sync
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into customers (auth_id, email, name)
  values (new.id, new.email, new.raw_user_meta_data->>'name')
  on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function admin_role(p_uid uuid) returns text language sql stable set search_path = public as $$
  select role from admin_users where auth_id = p_uid
$$;

-- ---------------------------------------------------------------- catalogue
create function product_json(p products, p_admin boolean) returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'name', p.name, 'descriptor', p.descriptor, 'description', p.description,
    'category', p.category, 'status', p.status, 'price', p.price, 'compareAtPrice', p.compare_at_price,
    'images', p.images, 'ingredients', p.ingredients, 'details', p.details, 'active', p.active,
    'sortOrder', p.sort_order, 'createdAt', p.created_at,
    'flavours', coalesce((select jsonb_agg(jsonb_build_object('slug', f.slug, 'name', f.name, 'colour', f.colour, 'image', f.image)
                          order by f.sort_order, f.name) from flavours f where f.product_id = p.id), '[]'),
    'variants', coalesce((select jsonb_agg(
        jsonb_build_object('id', v.id, 'flavour', f.slug, 'packCode', v.pack_code, 'sku', v.sku, 'price', v.price,
          'metadata', v.metadata, 'available', i.stock - i.reserved)
        || case when p_admin then jsonb_build_object('active', v.active, 'stock', i.stock, 'reserved', i.reserved) else '{}'::jsonb end
        order by (v.metadata->>'servings')::int nulls last, f.sort_order)
      from variants v join flavours f on f.id = v.flavour_id join inventory i on i.variant_id = v.id
      where v.product_id = p.id and (p_admin or v.active)), '[]')
  )
$$;

create function get_catalog() returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'products', coalesce((select jsonb_agg(product_json(p, false) order by p.sort_order, p.created_at) from products p where p.active), '[]'),
    'settings', (select jsonb_build_object('standardShipping', standard_shipping, 'expressShipping', express_shipping,
      'freeShippingThreshold', free_shipping_threshold) from store_settings)
  )
$$;

-- ---------------------------------------------------------------- pricing
-- The single source of truth for totals. Client-supplied prices are never read.
create function quote_order(p_items jsonb, p_coupon text, p_delivery text) returns jsonb
language plpgsql stable set search_path = public as $$
declare
  s store_settings; item record; r record; c coupons;
  lines jsonb := '[]'; v_subtotal int := 0; v_discount int := 0; v_shipping int; v_total int; v_code text; v_coupon_error text;
begin
  select * into s from store_settings;
  if p_delivery not in ('standard','express') then raise exception 'FORM:Choose a delivery method.'; end if;
  if jsonb_array_length(p_items) = 0 then raise exception 'FORM:Your bag is empty.'; end if;
  for item in
    select x->>'productId' as product, x->>'flavourId' as flavour, x->>'variantId' as pack, sum((x->>'quantity')::int)::int as qty
    from jsonb_array_elements(p_items) x group by 1,2,3 order by 1,2,3
  loop
    select v.id as variant_id, v.sku, v.price, v.metadata, p.name as product_name, f.name as flavour_name, i.stock - i.reserved as available
      into r
      from products p join flavours f on f.product_id = p.id join variants v on v.flavour_id = f.id join inventory i on i.variant_id = v.id
      where p.slug = item.product and f.slug = item.flavour and v.pack_code = item.pack
        and p.active and p.status = 'available' and v.active;
    if not found then raise exception 'FORM:An item in your bag is no longer available. Remove it and try again.'; end if;
    if item.qty < 1 or item.qty > 10 then raise exception 'FORM:Quantity must be between 1 and 10.'; end if;
    if r.available < item.qty then
      raise exception 'FORM:Only % left of % (%).', r.available, r.product_name, r.flavour_name;
    end if;
    v_subtotal := v_subtotal + r.price * item.qty;
    lines := lines || jsonb_build_object('productId', item.product, 'flavourId', item.flavour, 'variantId', item.pack,
      'skuId', r.variant_id, 'sku', r.sku, 'productName', r.product_name, 'flavourName', r.flavour_name,
      'packLabel', coalesce(r.metadata->>'label', item.pack), 'unitPrice', r.price, 'quantity', item.qty);
  end loop;

  if nullif(trim(p_coupon), '') is not null then
    select * into c from coupons where code = upper(trim(p_coupon));
    if not found or not c.active or (c.expires_at is not null and c.expires_at <= now()) then
      v_coupon_error := 'That code is not valid or has expired.';
    elsif v_subtotal < c.min_subtotal then
      v_coupon_error := format('Add ₹%s more to use this code.', c.min_subtotal - v_subtotal);
    else
      v_code := c.code;
      v_discount := case c.discount_type when 'percent' then v_subtotal * c.discount_value / 100 else c.discount_value end;
      v_discount := least(v_discount, v_subtotal - 1);
    end if;
  end if;

  v_shipping := case when p_delivery = 'express' then s.express_shipping
                     when v_subtotal - v_discount >= s.free_shipping_threshold then 0
                     else s.standard_shipping end;
  v_total := v_subtotal - v_discount + v_shipping;
  return jsonb_build_object('lines', lines, 'subtotal', v_subtotal, 'discount', v_discount, 'shipping', v_shipping,
    'tax', round(v_total * s.gst_rate / (100 + s.gst_rate))::int, 'total', v_total, 'coupon', v_code, 'couponError', v_coupon_error);
end $$;

-- ---------------------------------------------------------------- orders
create function order_json(o orders) returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object('id', o.id, 'number', o.number, 'accessToken', o.access_token, 'userId', o.user_id, 'guestRef', o.guest_ref,
    'email', o.email, 'phone', o.phone, 'customerName', o.customer_name, 'address', o.shipping_address,
    'deliveryMethod', o.delivery_method, 'paymentMethod', o.payment_method, 'subtotal', o.subtotal, 'discount', o.discount,
    'shipping', o.shipping, 'tax', o.tax, 'total', o.total, 'coupon', o.coupon_code, 'paymentStatus', o.payment_status,
    'fulfilmentStatus', o.fulfilment_status, 'gatewayOrderId', o.gateway_order_id, 'gatewayPaymentId', o.gateway_payment_id,
    'needsReview', o.needs_review, 'createdAt', o.created_at, 'paidAt', o.paid_at,
    'items', coalesce((select jsonb_agg(jsonb_build_object('productName', product_name, 'flavourName', flavour_name,
      'packLabel', pack_label, 'sku', sku, 'unitPrice', unit_price, 'quantity', quantity) order by product_name, flavour_name)
      from order_items where order_id = o.id), '[]'))
$$;

create function release_reservation(p_order uuid) returns void language plpgsql set search_path = public as $$
begin
  update orders set reservation_active = false where id = p_order and reservation_active;
  if found then
    update inventory i set reserved = i.reserved - oi.quantity
      from order_items oi where oi.order_id = p_order and oi.variant_id = i.variant_id;
  end if;
end $$;

create function release_expired_orders(p_minutes int default 30) returns int language plpgsql set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select id from orders where payment_status = 'pending' and reservation_active
           and created_at < now() - make_interval(mins => p_minutes) for update skip locked
  loop
    perform release_reservation(r.id);
    update orders set payment_status = 'failed' where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $$;

create function create_order(p jsonb) returns jsonb language plpgsql set search_path = public as $$
declare q jsonb; o orders; line jsonb;
begin
  perform release_expired_orders(30);
  -- Lock stock rows in a stable order so concurrent checkouts cannot oversell.
  perform 1 from inventory i join variants v on v.id = i.variant_id join flavours f on f.id = v.flavour_id join products pr on pr.id = v.product_id
    where exists (select 1 from jsonb_array_elements(p->'items') x
                  where x->>'productId' = pr.slug and x->>'flavourId' = f.slug and x->>'variantId' = v.pack_code)
    order by i.variant_id for update of i;
  q := quote_order(p->'items', p->>'coupon', p->>'delivery');
  if q->>'couponError' is not null then raise exception 'FORM:%', q->>'couponError'; end if;
  if (q->>'total')::int <> (p->>'expectedTotal')::int then
    raise exception 'FORM:Prices have changed. Review your updated total and try again.';
  end if;

  insert into orders (number, guest_ref, email, phone, customer_name, shipping_address, delivery_method, payment_method,
                      subtotal, discount, shipping, tax, total, coupon_code)
  values ('FORM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)), 'guest',
    p->>'email', p->>'phone', p->>'name', p->'address', p->>'delivery', p->>'payment',
    (q->>'subtotal')::int, (q->>'discount')::int, (q->>'shipping')::int, (q->>'tax')::int, (q->>'total')::int, q->>'coupon')
  returning * into o;

  for line in select * from jsonb_array_elements(q->'lines') loop
    insert into order_items (order_id, variant_id, product_name, flavour_name, pack_label, sku, unit_price, quantity)
    values (o.id, (line->>'skuId')::uuid, line->>'productName', line->>'flavourName', line->>'packLabel', line->>'sku',
            (line->>'unitPrice')::int, (line->>'quantity')::int);
    update inventory set reserved = reserved + (line->>'quantity')::int where variant_id = (line->>'skuId')::uuid;
  end loop;
  return order_json(o);
end $$;

create function get_order(p_id uuid, p_token uuid) returns jsonb language sql stable set search_path = public as $$
  select order_json(o) from orders o where o.id = p_id and o.access_token = p_token
$$;

create function set_gateway_order(p_id uuid, p_gateway text) returns void language sql set search_path = public as $$
  update orders set gateway_order_id = p_gateway where id = p_id
$$;

create function find_order_by_gateway(p_gateway text) returns jsonb language sql stable set search_path = public as $$
  select order_json(o) from orders o where gateway_order_id = p_gateway
$$;

-- Idempotent: safe to call from both the browser verification and the webhook.
create function mark_order_paid(p_id uuid, p_payment text) returns jsonb language plpgsql set search_path = public as $$
declare o orders; short boolean;
begin
  select * into o from orders where id = p_id for update;
  if not found then raise exception 'FORM:Order not found.'; end if;
  if o.payment_status = 'paid' then return order_json(o); end if;

  if o.fulfilment_status = 'cancelled' then
    update orders set needs_review = true where id = p_id;
  elsif o.reservation_active then
    update inventory i set stock = i.stock - oi.quantity, reserved = i.reserved - oi.quantity
      from order_items oi where oi.order_id = p_id and oi.variant_id = i.variant_id;
  else
    -- Money arrived after the reservation expired: take stock if it is still there, otherwise flag it.
    perform 1 from inventory i join order_items oi on oi.variant_id = i.variant_id where oi.order_id = p_id for update of i;
    select exists (select 1 from order_items oi left join inventory i on i.variant_id = oi.variant_id
                   where oi.order_id = p_id and coalesce(i.stock - i.reserved, 0) < oi.quantity) into short;
    if short then
      update orders set needs_review = true where id = p_id;
    else
      update inventory i set stock = i.stock - oi.quantity
        from order_items oi where oi.order_id = p_id and oi.variant_id = i.variant_id;
    end if;
  end if;
  update orders set payment_status = 'paid', paid_at = now(), gateway_payment_id = p_payment, reservation_active = false
    where id = p_id returning * into o;
  return order_json(o);
end $$;

create function mark_order_failed(p_id uuid) returns jsonb language plpgsql set search_path = public as $$
declare o orders;
begin
  select * into o from orders where id = p_id for update;
  if not found then raise exception 'FORM:Order not found.'; end if;
  if o.payment_status = 'pending' then
    perform release_reservation(p_id);
    update orders set payment_status = 'failed' where id = p_id;
  end if;
  select * into o from orders where id = p_id;
  return order_json(o);
end $$;

-- ---------------------------------------------------------------- admin
create function admin_products() returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(product_json(p, true) order by p.sort_order, p.created_at), '[]') from products p
$$;

-- Creates or updates a product with its flavours and variants in one transaction.
-- Stock is only taken from the payload for NEW variants; existing stock changes via admin_set_stock,
-- so saving a product form can never overwrite sales that happened while it was open.
create function admin_save_product(p jsonb) returns jsonb language plpgsql set search_path = public as $$
declare pr products; f jsonb; v jsonb; v_pid uuid; v_fid uuid; v_vid uuid; keep uuid[] := '{}'; n int := 0;
begin
  if p->>'id' is null then
    insert into products (name, slug, category) values (p->>'name', p->>'slug', p->>'category') returning id into v_pid;
  else
    v_pid := (p->>'id')::uuid;
  end if;
  update products set name = p->>'name', slug = p->>'slug', descriptor = p->>'descriptor', description = p->>'description',
    category = p->>'category', status = p->>'status', compare_at_price = (p->>'compareAtPrice')::int,
    images = array(select jsonb_array_elements_text(p->'images')),
    ingredients = array(select jsonb_array_elements_text(p->'ingredients')),
    details = p->'details', active = (p->>'active')::boolean, sort_order = (p->>'sortOrder')::int
    where id = v_pid;
  if not found then raise exception 'FORM:Product not found.'; end if;

  for f in select * from jsonb_array_elements(p->'flavours') loop
    insert into flavours (product_id, slug, name, colour, image, sort_order)
    values (v_pid, f->>'slug', f->>'name', f->>'colour', f->>'image', n)
    on conflict (product_id, slug) do update set name = excluded.name, colour = excluded.colour, image = excluded.image, sort_order = excluded.sort_order;
    n := n + 1;
  end loop;

  for v in select * from jsonb_array_elements(p->'variants') loop
    select id into v_fid from flavours where product_id = v_pid and slug = v->>'flavour';
    if v_fid is null then raise exception 'FORM:Variant % refers to an unknown flavour.', v->>'sku'; end if;
    insert into variants (product_id, flavour_id, pack_code, sku, price, active, metadata)
    values (v_pid, v_fid, v->>'packCode', v->>'sku', (v->>'price')::int, (v->>'active')::boolean, v->'metadata')
    on conflict (flavour_id, pack_code) do update set sku = excluded.sku, price = excluded.price, active = excluded.active, metadata = excluded.metadata
    returning id into v_vid;
    insert into inventory (variant_id, product_id, stock) values (v_vid, v_pid, coalesce((v->>'stock')::int, 0))
    on conflict (variant_id) do nothing;
    keep := keep || v_vid;
  end loop;

  if exists (select 1 from inventory where product_id = v_pid and reserved > 0 and variant_id <> all(keep)) then
    raise exception 'FORM:A variant you removed has stock reserved by a pending order. Set it inactive instead.';
  end if;
  delete from variants where product_id = v_pid and id <> all(keep);
  delete from flavours fl where fl.product_id = v_pid
    and not exists (select 1 from jsonb_array_elements(p->'flavours') x where x->>'slug' = fl.slug);
  update products set price = (select min(price) from variants where product_id = v_pid and active) where id = v_pid returning * into pr;
  return product_json(pr, true);
end $$;

create function admin_delete_product(p_id uuid) returns void language plpgsql set search_path = public as $$
begin
  if exists (select 1 from inventory where product_id = p_id and reserved > 0) then
    raise exception 'FORM:This product has pending orders. Deactivate it instead.';
  end if;
  delete from products where id = p_id;
end $$;

create function admin_set_stock(p_variant uuid, p_stock int) returns void language plpgsql set search_path = public as $$
declare r inventory;
begin
  select * into r from inventory where variant_id = p_variant for update;
  if not found then raise exception 'FORM:Variant not found.'; end if;
  if p_stock < r.reserved then raise exception 'FORM:Stock cannot be below the % units reserved by pending orders.', r.reserved; end if;
  update inventory set stock = p_stock where variant_id = p_variant;
end $$;

create function admin_inventory() returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('variantId', v.id, 'productName', p.name, 'flavourName', f.name,
    'packLabel', coalesce(v.metadata->>'label', v.pack_code), 'sku', v.sku, 'stock', i.stock, 'reserved', i.reserved,
    'active', v.active and p.active) order by p.sort_order, f.sort_order, v.pack_code), '[]')
  from inventory i join variants v on v.id = i.variant_id join flavours f on f.id = v.flavour_id join products p on p.id = v.product_id
$$;

create function admin_orders(p_payment text, p_limit int, p_offset int) returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'total', (select count(*) from orders where p_payment is null or payment_status = p_payment),
    'orders', coalesce((select jsonb_agg(order_json(o) order by o.created_at desc) from
      (select * from orders where p_payment is null or payment_status = p_payment order by created_at desc limit p_limit offset p_offset) o), '[]'))
$$;

create function admin_order(p_id uuid) returns jsonb language sql stable set search_path = public as $$
  select order_json(o) from orders o where id = p_id
$$;

create function admin_set_fulfilment(p_id uuid, p_status text) returns jsonb language plpgsql set search_path = public as $$
declare o orders;
begin
  select * into o from orders where id = p_id for update;
  if not found then raise exception 'FORM:Order not found.'; end if;
  if o.fulfilment_status = 'cancelled' then raise exception 'FORM:A cancelled order cannot be reopened.'; end if;
  if p_status in ('packed','shipped','delivered') and o.payment_status <> 'paid' then
    raise exception 'FORM:Only paid orders can be fulfilled.';
  end if;
  if p_status = 'cancelled' then
    if o.fulfilment_status in ('shipped','delivered') then raise exception 'FORM:Shipped orders cannot be cancelled.'; end if;
    if o.payment_status = 'pending' then
      perform release_reservation(p_id);
      update orders set payment_status = 'failed' where id = p_id;
    elsif o.payment_status = 'paid' and not o.needs_review then
      update inventory i set stock = i.stock + oi.quantity from order_items oi where oi.order_id = p_id and oi.variant_id = i.variant_id;
    end if;
  end if;
  update orders set fulfilment_status = p_status where id = p_id returning * into o;
  return order_json(o);
end $$;

create function admin_coupons() returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', code, 'discountType', discount_type, 'discountValue', discount_value,
    'minSubtotal', min_subtotal, 'expiresAt', expires_at, 'active', active) order by created_at desc), '[]') from coupons
$$;

create function admin_save_coupon(p jsonb) returns void language sql set search_path = public as $$
  insert into coupons (code, discount_type, discount_value, min_subtotal, expires_at, active)
  values (p->>'code', p->>'discountType', (p->>'discountValue')::int, (p->>'minSubtotal')::int, (p->>'expiresAt')::timestamptz, (p->>'active')::boolean)
  on conflict (code) do update set discount_type = excluded.discount_type, discount_value = excluded.discount_value,
    min_subtotal = excluded.min_subtotal, expires_at = excluded.expires_at, active = excluded.active
$$;

create function admin_delete_coupon(p_code text) returns void language sql set search_path = public as $$
  delete from coupons where code = p_code
$$;

create function admin_overview(p_days int) returns jsonb language sql stable set search_path = public as $$
  with days as (
    select d::date as day from generate_series((now() at time zone 'Asia/Kolkata')::date - (p_days - 1),
                                               (now() at time zone 'Asia/Kolkata')::date, interval '1 day') d
  ), paid as (
    select (paid_at at time zone 'Asia/Kolkata')::date as day, total from orders
    where payment_status = 'paid' and fulfilment_status <> 'cancelled'
  ), series as (
    select days.day, coalesce(sum(paid.total), 0)::int as revenue, count(paid.total)::int as orders
    from days left join paid using (day) group by days.day
  )
  select jsonb_build_object(
    'revenue', (select sum(revenue) from series),
    'orders', (select sum(orders) from series),
    'pending', (select count(*) from orders where payment_status = 'pending'),
    'toFulfil', (select count(*) from orders where payment_status = 'paid' and fulfilment_status in ('unfulfilled','packed')),
    'needsReview', (select count(*) from orders where needs_review),
    'series', (select jsonb_agg(jsonb_build_object('day', day, 'revenue', revenue, 'orders', orders) order by day) from series),
    'lowStock', coalesce((select jsonb_agg(x) from jsonb_array_elements(admin_inventory()) x
      where (x->>'active')::boolean and (x->>'stock')::int - (x->>'reserved')::int <= (select low_stock_threshold from store_settings)), '[]'))
$$;

-- ---------------------------------------------------------------- lock down
do $$ declare t text; begin
  foreach t in array array['customers','admin_users','store_settings','products','flavours','variants','inventory','coupons','carts','cart_items','orders','order_items']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true) on conflict do nothing;
