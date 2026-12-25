import { getCart, getProducts, MAX_QUANTITY, removeFromCart, setQuantity } from './db.js';
import { $, cardHtml, errorHtml, esc, money, showCartCount, size } from './common.js';

const list = $('#cart-items');
const status = $('#cart-status');
const note = $('#order-note');
const NOTE_KEY = 'glassico-note';

const trash = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const itemHtml = i => {
  const name = esc(`${i.brand} ${i.model}`);
  return `
  <li class="cart-item" data-id="${Number(i.product_id)}" data-quantity="${Number(i.quantity)}">
    <a class="photo" href="product.html?id=${Number(i.product_id)}"><img src="${esc(i.image_url)}" alt="${name}" width="1400" height="1400"></a>
    <div class="cart-info">
      <a class="cart-name" href="product.html?id=${Number(i.product_id)}">${name}</a>
      <span class="muted">${esc(i.color)}, cỡ ${size(i)} mm</span>
    </div>
    <div class="stepper">
      <button type="button" data-action="minus" aria-label="Giảm số lượng ${name}" ${i.quantity <= 1 ? 'disabled' : ''}>−</button>
      <output aria-label="Số lượng">${Number(i.quantity)}</output>
      <button type="button" data-action="plus" aria-label="Tăng số lượng ${name}" ${i.quantity >= MAX_QUANTITY ? 'disabled' : ''}>+</button>
    </div>
    <span class="cart-unit"><span class="price">${money(i.price)}</span>${i.list_price > i.price ? `<s class="list-price"><span class="sr-only">Giá niêm yết </span>${money(i.list_price)}</s>` : ''}</span>
    <span class="cart-total"><span class="muted">Thành tiền</span> <strong>${money(i.price * i.quantity)}</strong></span>
    <button class="icon-button" type="button" data-action="remove" aria-label="Xóa ${name} khỏi giỏ">${trash}</button>
  </li>`;
};

async function renderSuggest(items) {
  const inCart = new Set(items.map(i => i.product_id));
  const brands = new Set(items.map(i => i.brand));
  const products = (await getProducts()).filter(p => p.in_stock && !inCart.has(p.id));
  // Ưu tiên mẫu cùng hãng với kính trong giỏ, rồi đến các mẫu khác.
  const picks = [...products.filter(p => brands.has(p.brand)), ...products.filter(p => !brands.has(p.brand))].slice(0, 4);
  $('#suggest-grid').innerHTML = picks.map(cardHtml).join('');
  $('#suggest').hidden = !picks.length;
}

async function render() {
  const items = await getCart();
  showCartCount(items);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const listTotal = items.reduce((sum, i) => sum + Math.max(i.list_price, i.price) * i.quantity, 0);
  $('#loading').hidden = true;
  $('#cart').hidden = !items.length;
  $('#cart-empty').hidden = items.length > 0;
  $('#crumb-count').textContent = `Giỏ hàng (${count})`;
  $('#cart-count-line').textContent = `Bạn đang có ${count} sản phẩm trong giỏ hàng`;
  list.innerHTML = items.map(itemHtml).join('');
  $('#subtotal').textContent = money(listTotal);
  $('#saving').textContent = `−${money(listTotal - total)}`;
  $('#total').textContent = money(total);
  await renderSuggest(items);
}

// Ghi chú lưu trong trình duyệt, trang đặt hàng đọc lại và gửi kèm đơn.
note.value = localStorage.getItem(NOTE_KEY) ?? '';
note.addEventListener('input', () => localStorage.setItem(NOTE_KEY, note.value));

list.addEventListener('click', async e => {
  const button = e.target.closest('button[data-action]');
  if (!button) return;
  const { id, quantity } = button.closest('li').dataset;
  const { action } = button.dataset;
  list.inert = true;
  status.textContent = '';
  try {
    if (action === 'remove') await removeFromCart(Number(id));
    else await setQuantity(Number(id), Number(quantity) + (action === 'plus' ? 1 : -1));
    await render();
    status.textContent = action === 'remove' ? 'Đã xóa sản phẩm khỏi giỏ.' : 'Đã cập nhật số lượng.';
  } catch (err) {
    console.error(err);
    status.textContent = `Chưa cập nhật được giỏ hàng: ${err.message}. Bạn thử lại nhé.`;
  } finally {
    list.inert = false;
    list.querySelector(`li[data-id="${id}"] button[data-action="${action}"]`)?.focus();
  }
});

// Nút "Thêm vào giỏ" ở mục gợi ý: thêm xong thì vẽ lại giỏ.
$('#suggest').addEventListener('click', e => {
  if (e.target.closest('[data-add]')) setTimeout(() => render().catch(console.error), 900);
});

try {
  await render();
} catch (err) {
  console.error(err);
  $('#loading').innerHTML = errorHtml(err.message);
}
