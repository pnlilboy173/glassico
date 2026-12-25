// Chọn database theo nơi website đang chạy. Các trang chỉ gọi file này.
// - Trên máy (localhost): SQLite. Thêm ?db=supabase vào địa chỉ để thử Supabase.
// - Online: Supabase nếu đã điền js/config.js, chưa điền thì SQLite.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
const param = new URLSearchParams(location.search).get('db');
if (isLocal && param) sessionStorage.setItem('glassico-db', param);

const configured = Boolean(SUPABASE_URL && SUPABASE_KEY);
const useSupabase = configured && (!isLocal || sessionStorage.getItem('glassico-db') === 'supabase');

const backend = await import(useSupabase ? './db-supabase.js' : './db-sqlite.js');

export const DB_NAME = useSupabase ? 'Supabase' : 'SQLite WebAssembly';
export const MAX_QUANTITY = 10;
export const {
  getProducts, getProduct, getCart, addToCart, setQuantity, removeFromCart, placeOrder, sendMessage,
} = backend;
