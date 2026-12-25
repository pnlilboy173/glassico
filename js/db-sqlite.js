// SQLite chạy trong trình duyệt bằng sql.js, file database lưu ở IndexedDB.
const SQLJS = 'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/';
const MAX = 10;

const userId = (() => {
  let id = localStorage.getItem('glassico-user');
  if (!id) localStorage.setItem('glassico-user', id = crypto.randomUUID());
  return id;
})();

/* ---------- IndexedDB: nơi cất file database ---------- */
const store = new Promise((resolve, reject) => {
  const req = indexedDB.open('glassico', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('files');
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

async function storeGet(key) {
  const idb = await store;
  return new Promise((resolve, reject) => {
    const req = idb.transaction('files').objectStore('files').get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function storePut(entries) {
  const idb = await store;
  return new Promise((resolve, reject) => {
    const tx = idb.transaction('files', 'readwrite');
    for (const [key, value] of Object.entries(entries)) tx.objectStore('files').put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ---------- Mở và ghi database ---------- */
async function loadText(path) {
  const res = await fetch(new URL(path, import.meta.url));
  if (!res.ok) throw new Error(`Không tải được ${path}`);
  return res.text();
}

async function loadEngine() {
  await new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SQLJS + 'sql-wasm.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Không tải được thư viện sql.js'));
    document.head.append(s);
  });
  return window.initSqlJs({ locateFile: f => SQLJS + f });
}

const lock = fn => navigator.locks.request('glassico-db', fn);

async function openSaved(SQL) {
  const db = new SQL.Database(await storeGet('db'));
  db.run('pragma foreign_keys = on');
  return db;
}

// Database tạo từ bản cũ còn thiếu các cột này.
function addMissingColumns(db) {
  const columns = query(db, 'pragma table_info(orders)').map(c => c.name);
  if (!columns.includes('email')) db.run('alter table orders add column email text');
  if (!columns.includes('note')) db.run('alter table orders add column note text');
  if (!columns.includes('payment_method')) {
    db.run("alter table orders add column payment_method text not null default 'cod' check (payment_method in ('cod', 'bank'))");
  }
}

// Tạo bảng và nạp sản phẩm ở lần đầu, hoặc khi schema.sql, seed.sql thay đổi.
const engine = (async () => {
  const [SQL, schema, seed] = await Promise.all([
    loadEngine(), loadText('../sqlite/schema.sql'), loadText('../sqlite/seed.sql'),
  ]);
  await lock(async () => {
    if (await storeGet('seed') === schema + seed) return;
    const db = await openSaved(SQL);
    db.exec(schema);
    addMissingColumns(db);
    db.exec(seed);
    await storePut({ db: db.export(), seed: schema + seed });
    db.close();
  });
  return SQL;
})();

function query(db, sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    return rows;
  } finally {
    stmt.free();
  }
}

async function read(sql, params) {
  const db = await openSaved(await engine);
  try { return query(db, sql, params); } finally { db.close(); }
}

// Mỗi lần ghi đều mở bản mới nhất, nên mở nhiều tab không ghi đè lên nhau.
async function write(fn) {
  const SQL = await engine;
  return lock(async () => {
    const db = await openSaved(SQL);
    try {
      db.run('begin');
      const result = fn(db);
      db.run('commit');
      await storePut({ db: db.export() });
      return result;
    } finally {
      db.close();
    }
  });
}

/* ---------- Các hàm dùng cho trang web ---------- */
const CART = `select c.product_id, c.quantity, p.*
  from cart_items c join products p on p.id = c.product_id
  where c.user_id = ? order by c.created_at, c.product_id`;

export const getProducts = () => read('select * from products order by id');

export const getProduct = async id =>
  (await read('select * from products where id = ?', [id]))[0] ?? null;

export const getCart = () => read(CART, [userId]);

export const addToCart = productId => write(db => {
  db.run(`insert into cart_items (user_id, product_id) values (?, ?)
          on conflict (user_id, product_id)
          do update set quantity = min(quantity + 1, ${MAX})`, [userId, productId]);
});

export const setQuantity = (productId, quantity) => write(db => {
  db.run('update cart_items set quantity = ? where user_id = ? and product_id = ?',
    [quantity, userId, productId]);
});

export const removeFromCart = productId => write(db => {
  db.run('delete from cart_items where user_id = ? and product_id = ?', [userId, productId]);
});

export const placeOrder = ({ name, phone, email, address, payment, note }) => write(db => {
  const items = query(db, CART, [userId]);
  if (!items.length) throw new Error('Giỏ hàng đang trống');
  if (items.some(i => !i.in_stock)) throw new Error('Giỏ hàng có sản phẩm đã hết hàng');
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const [{ id }] = query(db, `insert into orders (user_id, customer_name, phone, email, address, payment_method, note, total)
    values (?, ?, ?, ?, ?, ?, ?, ?) returning id`, [userId, name, phone, email, address, payment, note ?? null, total]);
  for (const i of items) {
    db.run('insert into order_items (order_id, product_id, quantity, unit_price) values (?, ?, ?, ?)',
      [id, i.product_id, i.quantity, i.price]);
  }
  db.run('delete from cart_items where user_id = ?', [userId]);
  return id;
});

export const sendMessage = ({ name, phone, topic, message }) => write(db => {
  db.run('insert into messages (user_id, name, phone, topic, message) values (?, ?, ?, ?, ?)',
    [userId, name, phone, topic, message]);
});
