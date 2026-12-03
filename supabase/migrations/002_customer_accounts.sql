-- Customer accounts: link orders to the signed-in shopper and list their history.
-- Run after 001_commerce.sql.

-- p.userId is set by the Worker from a verified session; it is never taken from the browser.
create function link_order_user(p_order uuid, p_uid uuid) returns void language plpgsql set search_path = public as $$
begin
  insert into customers (auth_id, email, name)
    select id, email, raw_user_meta_data->>'name' from auth.users where id = p_uid
    on conflict (auth_id) do nothing;
  update orders set user_id = p_uid, guest_ref = null where id = p_order and user_id is null;
end $$;

create function customer_orders(p_uid uuid) returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(order_json(o) order by o.created_at desc), '[]')
  from (select * from orders where user_id = p_uid order by created_at desc limit 50) o
$$;

create index orders_user_idx on orders (user_id, created_at desc);

revoke execute on function link_order_user(uuid, uuid), customer_orders(uuid) from public, anon, authenticated;
grant execute on function link_order_user(uuid, uuid), customer_orders(uuid) to service_role;
