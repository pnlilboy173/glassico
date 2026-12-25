// Hàm dùng chung cho mọi trang.
import { addToCart, DB_NAME, getCart, MAX_QUANTITY } from './db.js';

export const $ = selector => document.querySelector(selector);

// Chân trang ghi đúng database đang dùng.
const dbName = document.querySelector('#db-name');
if (dbName) dbName.textContent = `Dữ liệu đọc từ ${DB_NAME}`;

export const esc = value => String(value).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const money = value => Number(value).toLocaleString('vi-VN') + '₫';

export const size = p =>
  `<span class="nowrap">${Number(p.lens_mm)}-${Number(p.bridge_mm)}-${Number(p.temple_mm)}</span>`;

export const categoryName = p => (p.category === 'kinh-mat' ? 'Kính mát' : 'Gọng kính');

// Phần trăm giảm so với giá niêm yết, ví dụ 20.
export const discount = p => (p.list_price > p.price ? Math.round(100 - (100 * p.price) / p.list_price) : 0);

export const priceHtml = p => `<span class="price">${money(p.price)}</span>` +
  (p.list_price > p.price ? ` <s class="list-price"><span class="sr-only">Giá niêm yết </span>${money(p.list_price)}</s>` : '');

export const cardHtml = p => `
  <li class="card-item">
    ${discount(p) ? `<span class="sale-badge">-${discount(p)}%</span>` : ''}
    <a class="card" href="product.html?id=${Number(p.id)}">
      <span class="photo"><img src="${esc(p.image_url)}" alt="" width="1400" height="1400" loading="lazy"></span>
      <span class="card-brand">${esc(p.brand)}</span>
      <span class="card-model">${esc(p.model)}</span>
      <span class="muted">${esc(p.color)}, cỡ ${size(p)}</span>
      <span class="card-price">${p.in_stock ? priceHtml(p) : 'Hết hàng'}</span>
    </a>
    ${p.in_stock ? `<button class="quick-add" type="button" data-add="${Number(p.id)}">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1.4" fill="currentColor"/><circle cx="17" cy="19" r="1.4" fill="currentColor"/></svg>
      <span>Thêm vào giỏ</span><span class="sr-only"> ${esc(p.brand)} ${esc(p.model)}</span>
    </button>` : ''}
  </li>`;

// Nút "Thêm vào giỏ" trên thẻ sản phẩm, dùng chung cho mọi trang có danh sách.
document.addEventListener('click', async event => {
  const button = event.target.closest('[data-add]');
  if (!button || button.disabled) return;
  const id = Number(button.dataset.add);
  const label = button.querySelector('span');
  button.disabled = true;
  label.textContent = 'Đang thêm…';
  try {
    const before = (await getCart()).find(i => i.product_id === id)?.quantity ?? 0;
    if (before >= MAX_QUANTITY) {
      label.textContent = `Tối đa ${MAX_QUANTITY} chiếc`;
    } else {
      await addToCart(id);
      showCartCount(await getCart());
      label.textContent = 'Đã thêm vào giỏ ✓';
      button.classList.add('is-added');
    }
  } catch {
    label.textContent = 'Lỗi, thử lại';
  }
  setTimeout(() => {
    label.textContent = 'Thêm vào giỏ';
    button.classList.remove('is-added');
    button.disabled = false;
  }, 1800);
});

export const showCartCount = items => {
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  $('#cart-count').textContent = count;
};

export const refreshCartCount = async () => showCartCount(await getCart());

export const errorHtml = message => `
  <div class="notice" role="alert">
    <p><strong>Chưa tải được dữ liệu.</strong> Kiểm tra kết nối mạng rồi tải lại trang.</p>
    <p class="muted">Chi tiết: ${esc(message)}</p>
    <button class="button secondary" type="button" onclick="location.reload()">Tải lại trang</button>
  </div>`;
