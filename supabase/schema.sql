-- Glassico: cấu trúc database. Chạy một lần trong Supabase > SQL Editor.
-- Cần bật: Authentication > Sign In / Providers > Allow anonymous sign-ins.

create table public.products (
  id bigint generated always as identity primary key,
  brand text not null,
  model text not null,
  color_code text not null,
  color text not null,
  category text not null check (category in ('kinh-mat', 'gong-kinh')),
  price integer not null check (price > 0),          -- giá bán, VND
  list_price integer not null,                       -- giá niêm yết, VND
  lens_mm smallint not null,
  bridge_mm smallint not null,
  temple_mm smallint not null,
  material text not null,
  image_url text not null,
  image_credit text not null,                        -- nguồn ảnh
  source_url text not null,                          -- trang sản phẩm gốc
  in_stock boolean not null default true,
  unique (brand, model, color_code)
);

create table public.cart_items (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  product_id bigint not null references public.products on delete cascade,
  quantity integer not null default 1 check (quantity between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  phone text not null check (phone ~ '^0[0-9]{9}$'),
  email text check (char_length(email) <= 200),
  address text not null check (char_length(address) between 5 and 300),
  payment_method text not null default 'cod' check (payment_method in ('cod', 'bank')),  -- cod: trả khi nhận, bank: chuyển khoản
  note text check (char_length(note) <= 500),        -- ghi chú của khách
  total bigint not null,
  created_at timestamptz not null default now()
);

create table public.order_items (
  order_id bigint not null references public.orders on delete cascade,
  product_id bigint not null references public.products,
  quantity integer not null,
  unit_price integer not null,
  primary key (order_id, product_id)
);

-- Phân quyền: ai cũng xem được sản phẩm, mỗi khách chỉ thấy giỏ và đơn của mình.
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on public.products, public.cart_items, public.orders, public.order_items
  from anon, authenticated;
grant select on public.products to anon, authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select on public.orders, public.order_items to authenticated;

create policy "xem san pham" on public.products
  for select to anon, authenticated using (true);

create policy "gio hang cua minh" on public.cart_items
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "don hang cua minh" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));

create policy "chi tiet don cua minh" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.orders o
            where o.id = order_id and o.user_id = (select auth.uid()))
  );

-- Lời nhắn từ khối liên hệ: ai cũng gửi được, không ai đọc được qua API.
create table public.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (phone ~ '^0[0-9]{9}, tạo đơn rồi xóa giỏ trong cùng một giao dịch.
create function public.place_order(p_name text, p_phone text, p_address text, p_email text, p_payment text, p_note text default null)
returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_order bigint;
  v_total bigint;
begin
  if v_user is null then
    raise exception 'Chưa có phiên khách hàng';
  end if;

  -- Khóa giỏ để bấm đặt hàng hai lần không tạo hai đơn.
  perform 1 from public.cart_items where user_id = v_user for update;

  if exists (select 1 from public.cart_items c
             join public.products p on p.id = c.product_id
             where c.user_id = v_user and not p.in_stock) then
    raise exception 'Giỏ hàng có sản phẩm đã hết hàng';
  end if;

  select sum(p.price::bigint * c.quantity) into v_total
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = v_user;

  if v_total is null then
    raise exception 'Giỏ hàng đang trống';
  end if;

  insert into public.orders (user_id, customer_name, phone, email, address, payment_method, note, total)
  values (v_user, trim(p_name), p_phone, p_email, trim(p_address), p_payment, nullif(trim(p_note), ''), v_total)
  returning id into v_order;

  insert into public.order_items (order_id, product_id, quantity, unit_price)
  select v_order, c.product_id, c.quantity, p.price
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = v_user;

  delete from public.cart_items where user_id = v_user;
  return v_order;
end;
$$;

revoke execute on function public.place_order(text, text, text, text, text, text) from public, anon;
grant execute on function public.place_order(text, text, text, text, text, text) to authenticated;
),
  topic text not null check (topic in ('tu-van', 'don-hang', 'bao-hanh', 'gop-y')),
  message text not null check (char_length(message) between 5 and 1000),
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant insert (name, phone, topic, message) on public.messages to anon, authenticated;
create policy "gui loi nhan" on public.messages
  for insert to anon, authenticated with check (true);

-- Đặt hàng: lấy giá từ bảng products, tạo đơn rồi xóa giỏ trong cùng một giao dịch.
create function public.place_order(p_name text, p_phone text, p_address text, p_email text, p_payment text, p_note text default null)
returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_order bigint;
  v_total bigint;
begin
  if v_user is null then
    raise exception 'Chưa có phiên khách hàng';
  end if;

  -- Khóa giỏ để bấm đặt hàng hai lần không tạo hai đơn.
  perform 1 from public.cart_items where user_id = v_user for update;

  if exists (select 1 from public.cart_items c
             join public.products p on p.id = c.product_id
             where c.user_id = v_user and not p.in_stock) then
    raise exception 'Giỏ hàng có sản phẩm đã hết hàng';
  end if;

  select sum(p.price::bigint * c.quantity) into v_total
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = v_user;

  if v_total is null then
    raise exception 'Giỏ hàng đang trống';
  end if;

  insert into public.orders (user_id, customer_name, phone, email, address, payment_method, note, total)
  values (v_user, trim(p_name), p_phone, p_email, trim(p_address), p_payment, nullif(trim(p_note), ''), v_total)
  returning id into v_order;

  insert into public.order_items (order_id, product_id, quantity, unit_price)
  select v_order, c.product_id, c.quantity, p.price
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = v_user;

  delete from public.cart_items where user_id = v_user;
  return v_order;
end;
$$;

revoke execute on function public.place_order(text, text, text, text, text, text) from public, anon;
grant execute on function public.place_order(text, text, text, text, text, text) to authenticated;
