-- Landing page content edited in the admin dashboard. Run after 002_customer_accounts.sql.
alter table store_settings add column content jsonb not null default '{}';

create or replace function get_catalog() returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'products', coalesce((select jsonb_agg(product_json(p, false) order by p.sort_order, p.created_at) from products p where p.active), '[]'),
    'settings', (select jsonb_build_object('standardShipping', standard_shipping, 'expressShipping', express_shipping,
      'freeShippingThreshold', free_shipping_threshold) from store_settings),
    'content', (select content from store_settings)
  )
$$;

create function admin_get_content() returns jsonb language sql stable set search_path = public as $$
  select content from store_settings
$$;

create function admin_save_content(p jsonb) returns jsonb language sql set search_path = public as $$
  update store_settings set content = p where id returning content
$$;

revoke execute on function admin_get_content(), admin_save_content(jsonb) from public, anon, authenticated;
grant execute on function admin_get_content(), admin_save_content(jsonb) to service_role;
