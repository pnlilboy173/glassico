import { getCart, placeOrder } from './db.js';
import { $, errorHtml, esc, money, showCartCount, size } from './common.js';

const form = $('#order-form');
const NOTE_KEY = 'glassico-note';
form.note.value = localStorage.getItem(NOTE_KEY) ?? '';
form.note.addEventListener('input', () => localStorage.setItem(NOTE_KEY, form.note.value));
const payments = { cod: 'Trả tiền khi nhận hàng', bank: 'Chuyển khoản ngân hàng' };

const itemHtml = i => `
  <li>
    <span class="photo"><img src="${esc(i.image_url)}" alt="" width="1400" height="1400"></span>
    <span><strong>${esc(i.brand)} ${esc(i.model)}</strong>
      <span class="muted">${esc(i.color)}, cỡ ${size(i)}</span>
      <span class="muted">Số lượng: ${Number(i.quantity)}</span></span>
    <span class="price">${money(i.price * i.quantity)}</span>
  </li>`;

async function render() {
  const items = await getCart();
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  showCartCount(items);
  $('#loading').hidden = true;
  $('#checkout').hidden = !items.length;
  $('#cart-empty').hidden = items.length > 0;
  $('#summary-items').innerHTML = items.map(itemHtml).join('');
  $('#subtotal').textContent = $('#total').textContent = money(total);
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const f = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  const order = {
    name: f.name,
    phone: f.phone,
    email: f.email || null,
    address: [f.street, f.ward, f.province].join(', '),
    payment: f.payment,
    note: f.note || null,
  };
  const button = form.querySelector('button');
  button.disabled = true;
  button.textContent = 'Đang gửi đơn…';
  $('#order-error').textContent = '';
  try {
    const total = $('#total').textContent;
    const id = await placeOrder(order);
    $('#order-id').textContent = id;
    $('#done-name').textContent = `${order.name}, ${order.phone}`;
    $('#done-address').textContent = order.address;
    $('#done-payment').textContent = payments[order.payment];
    $('#done-total').textContent = total;
    form.reset();
    localStorage.removeItem(NOTE_KEY);
    showCartCount([]);
    $('#checkout').hidden = true;
    $('#order-done').hidden = false;
    $('#order-done h1').focus();
  } catch (err) {
    console.error(err);
    $('#order-error').textContent = `Chưa đặt được hàng: ${err.message}. Giỏ hàng vẫn còn nguyên.`;
  } finally {
    button.disabled = false;
    button.textContent = 'Hoàn tất đơn hàng';
  }
});

try {
  await render();
} catch (err) {
  console.error(err);
  $('#loading').outerHTML = errorHtml(err.message);
}
