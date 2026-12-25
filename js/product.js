import { addToCart, getCart, getProduct, getProducts, MAX_QUANTITY } from './db.js';
import { $, cardHtml, categoryName, discount, errorHtml, esc, priceHtml, refreshCartCount, showCartCount, size } from './common.js';

const view = $('#product');

// Hình vẽ gọng theo đúng tỉ lệ số đo của sản phẩm (1mm = 2 đơn vị).
function diagram(p) {
  const lens = p.lens_mm * 2, bridge = p.bridge_mm * 2, temple = p.temple_mm * 2;
  const x1 = 6, x2 = x1 + lens, x3 = x2 + bridge, x4 = x3 + lens, end = x1 + temple;
  const width = Math.max(x4, end) + 6;
  const dim = (a, b, y, label) => `
    <path d="M${a} ${y - 5}V${y + 5}M${b} ${y - 5}V${y + 5}M${a} ${y}H${b}" class="dim"/>
    <text x="${(a + b) / 2}" y="${y + 20}">${label}</text>`;
  return `<svg class="diagram" viewBox="0 0 ${width} 190" role="img"
      aria-label="Tròng rộng ${p.lens_mm} mm, cầu kính ${p.bridge_mm} mm, càng dài ${p.temple_mm} mm">
    <rect x="${x1}" y="6" width="${lens}" height="70" rx="26" class="frame"/>
    <rect x="${x3}" y="6" width="${lens}" height="70" rx="26" class="frame"/>
    <path d="M${x2} 34H${x3}" class="bridge"/>
    ${dim(x1, x2, 94, `${p.lens_mm} mm`)}
    ${dim(x2, x3, 94, p.bridge_mm)}
    <path d="M${x1} 142H${end - 34}Q${end - 8} 142 ${end} 154" class="frame"/>
    ${dim(x1, end, 166, `${p.temple_mm} mm`)}
  </svg>`;
}

function render(p) {
  const name = `${p.brand} ${p.model}`;
  document.title = `${name} | Glassico`;
  $('#crumb').textContent = name;
  view.innerHTML = `
    <div class="photo photo-large"><img src="${esc(p.image_url)}" alt="${esc(`${categoryName(p)} ${name}, ${p.color}`)}" width="1400" height="1400"></div>
    <div class="detail">
      <p class="detail-brand"><a href="index.html?brand=${encodeURIComponent(p.brand)}#san-pham">${esc(p.brand)}</a></p>
      <h1>${esc(p.model)}</h1>
      <p class="detail-price">${priceHtml(p)}${discount(p) ? ` <span class="sale-chip">-${discount(p)}%</span>` : ''}</p>
      <div class="actions">
        <button class="button" id="add" type="button" ${p.in_stock ? '' : 'disabled'}>${p.in_stock ? 'Thêm vào giỏ' : 'Hết hàng'}</button>
        <a class="button secondary" href="cart.html">Xem giỏ hàng</a>
      </div>
      <p id="message" role="status"></p>
      <h2>Kích thước ${size(p)}</h2>
      ${diagram(p)}
      <dl class="specs">
        <dt>Rộng tròng</dt><dd>${p.lens_mm} mm</dd>
        <dt>Cầu kính</dt><dd>${p.bridge_mm} mm</dd>
        <dt>Dài càng</dt><dd>${p.temple_mm} mm</dd>
        <dt>Loại</dt><dd>${categoryName(p)}</dd>
        <dt>Màu</dt><dd>${esc(p.color)} (mã ${esc(p.color_code)})</dd>
        <dt>Chất liệu</dt><dd>${esc(p.material)}</dd>
      </dl>
      <p><a href="about.html#chon-co">Cách chọn cỡ kính vừa mặt</a></p>
      <p class="muted small">Ảnh và thông tin: <a href="${esc(p.source_url)}" target="_blank" rel="noopener">${esc(p.image_credit)}</a>, giá tham khảo ngày 24/12/2026.</p>
    </div>`;

  $('#add').addEventListener('click', async e => {
    const button = e.currentTarget;
    button.disabled = true;
    $('#message').textContent = 'Đang thêm vào giỏ…';
    try {
      const before = (await getCart()).find(i => i.product_id === p.id)?.quantity ?? 0;
      if (before >= MAX_QUANTITY) {
        $('#message').textContent = `Mỗi mẫu đặt tối đa ${MAX_QUANTITY} chiếc.`;
        return;
      }
      await addToCart(p.id);
      showCartCount(await getCart());
      $('#message').textContent = `Đã thêm vào giỏ. Bạn đang có ${before + 1} chiếc mẫu này.`;
    } catch (err) {
      console.error(err);
      $('#message').textContent = `Chưa thêm được vào giỏ: ${err.message}. Bạn thử lại nhé.`;
    } finally {
      button.disabled = false;
    }
  });
}

try {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const product = Number.isInteger(id) && id > 0 ? await getProduct(id) : null;
  if (product) {
    render(product);
    const related = (await getProducts())
      .filter(p => p.brand === product.brand && p.id !== product.id)
      .sort((a, b) => (b.category === product.category) - (a.category === product.category))
      .slice(0, 3);
    if (related.length) {
      $('#related-title').textContent = `Mẫu khác của ${product.brand}`;
      $('#related-grid').innerHTML = related.map(cardHtml).join('');
      $('#related').hidden = false;
    }
  } else {
    $('#crumb').textContent = 'Không tìm thấy';
    view.innerHTML = `<div class="notice"><h1>Không tìm thấy mẫu kính này</h1>
      <p>Đường dẫn có thể đã sai hoặc sản phẩm không còn bán.</p>
      <a class="button" href="index.html#san-pham">Xem tất cả mẫu kính</a></div>`;
  }
  await refreshCartCount();
} catch (err) {
  console.error(err);
  view.innerHTML = errorHtml(err.message);
}
