// Supabase: dùng cho bản online. Quyền truy cập được quy định trong supabase/schema.sql.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const MAX = 10;
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

async function run(request) {
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return data;
}

const hasSession = async () => Boolean((await run(sb.auth.getSession())).session);

// Chỉ tạo phiên khách ẩn danh khi khách thật sự thêm hàng vào giỏ.
async function ensureSession() {
  if (!await hasSession()) await run(sb.auth.signInAnonymously());
}

export const getProducts = () => run(sb.from('products').select('*').order('id'));

export const getProduct = id => run(sb.from('products').select('*').eq('id', id).maybeSingle());

export async function getCart() {
  if (!await hasSession()) return [];
  const rows = await run(sb.from('cart_items')
    .select('product_id, quantity, products(*)').order('created_at').order('product_id'));
  return rows.map(({ products, ...item }) => ({ ...products, ...item }));
}

export async function addToCart(productId) {
  await ensureSession();
  const current = await run(sb.from('cart_items')
    .select('quantity').eq('product_id', productId).maybeSingle());
  if (current) return setQuantity(productId, Math.min(current.quantity + 1, MAX));
  await run(sb.from('cart_items').insert({ product_id: productId }));
}

export const setQuantity = (productId, quantity) =>
  run(sb.from('cart_items').update({ quantity }).eq('product_id', productId));

export const removeFromCart = productId =>
  run(sb.from('cart_items').delete().eq('product_id', productId));

export const placeOrder = ({ name, phone, email, address, payment, note }) =>
  run(sb.rpc('place_order', {
    p_name: name, p_phone: phone, p_address: address, p_email: email, p_payment: payment, p_note: note ?? null,
  }));

// Khách chưa đăng nhập vẫn gửi được, nhưng không đọc lại được lời nhắn nào.
export const sendMessage = ({ name, phone, topic, message }) =>
  run(sb.from('messages').insert({ name, phone, topic, message }));
