-- Glassico: database SQLite cho bản chạy trên máy.
-- Cùng tên bảng và cột với supabase/schema.sql.
-- Chạy trong trình duyệt bằng sql.js, mỗi trình duyệt có database riêng.
-- SQLite không có đăng nhập và phân quyền, nên user_id là mã phiên do trang web tạo.

pragma foreign_keys = on;  -- phải bật lại ở mỗi kết nối

create table if not exists products (
  id integer primary key autoincrement,
  brand text not null,
  model text not null,
  color_code text not null,
  color text not null,
  category text not null check (category in ('kinh-mat', 'gong-kinh')),
  price integer not null check (price > 0),          -- giá bán, VND
  list_price integer not null,                       -- giá niêm yết, VND
  lens_mm integer not null,
  bridge_mm integer not null,
  temple_mm integer not null,
  material text not null,
  image_url text not null,
  image_credit text not null,
  source_url text not null,
  in_stock integer not null default 1 check (in_stock in (0, 1)),
  unique (brand, model, color_code)
);

create table if not exists cart_items (
  user_id text not null,
  product_id integer not null references products (id) on delete cascade,
  quantity integer not null default 1 check (quantity between 1 and 10),
  created_at text not null default current_timestamp,
  primary key (user_id, product_id)
);

create table if not exists orders (
  id integer primary key autoincrement,
  user_id text not null,
  customer_name text not null check (length(customer_name) between 2 and 100),
  phone text not null check (length(phone) = 10 and phone glob '0*' and phone not glob '*[^0-9]*'),
  email text,
  address text not null check (length(address) between 5 and 300),
  payment_method text not null default 'cod' check (payment_method in ('cod', 'bank')),  -- cod: trả khi nhận, bank: chuyển khoản
  note text check (length(note) <= 500),             -- ghi chú của khách
  total integer not null,
  created_at text not null default current_timestamp
);

create table if not exists messages (
  id integer primary key autoincrement,
  user_id text not null,
  name text not null check (length(name) between 2 and 100),
  phone text not null check (length(phone) = 10 and phone glob '0*' and phone not glob '*[^0-9]*'),
  topic text not null check (topic in ('tu-van', 'don-hang', 'bao-hanh', 'gop-y')),
  message text not null check (length(message) between 5 and 1000),
  created_at text not null default current_timestamp
);

create table if not exists order_items (
  order_id integer not null references orders (id) on delete cascade,
  product_id integer not null references products (id),
  quantity integer not null,
  unit_price integer not null,
  primary key (order_id, product_id)
);
