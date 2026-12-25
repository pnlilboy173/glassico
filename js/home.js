import { getProducts } from './db.js';
import { $, cardHtml, errorHtml, esc, money, refreshCartCount } from './common.js';

const PAGE = 12;
const form = $('#filters');
const grid = $('#grid');
const more = $('#more');
const fields = ['q', 'type', 'brand', 'size', 'sort'];
let products = [];
let visible = PAGE;

// Bỏ dấu để gõ "den bong" vẫn tìm được "Đen bóng".
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd');

const sizes = {
  nho: p => p.lens_mm <= 52,
  vua: p => p.lens_mm > 52 && p.lens_mm <= 56,
  rong: p => p.lens_mm > 56,
};
const sorts = {
  'gia-tang': (a, b) => a.price - b.price,
  'gia-giam': (a, b) => b.price - a.price,
};

// Năm và nơi ra đời của từng hãng. Số mẫu và giá lấy từ database.
const origins = {
  'Ray-Ban': '1937, Mỹ',
  'Oakley': '1975, California',
  'Versace': '1978, Milan',
  'Burberry': '1856, Anh',
  'Porsche Design': '1972, Stuttgart',
  'Emporio Armani': '1981, Milan',
  'Michael Kors': '1981, New York',
  'Oliver Peoples': '1986, Los Angeles',
};

function renderBrands(brands) {
  $('#brand-list').innerHTML = brands.map(brand => {
    const items = products.filter(p => p.brand === brand);
    const from = Math.min(...items.map(p => p.price));
    return `
      <li><a href="index.html?brand=${encodeURIComponent(brand)}#san-pham">
        <img src="${esc(items[0].image_url)}" alt="" width="1400" height="1400" loading="lazy">
        <span class="brand-name">${esc(brand)}</span>
        <span class="muted">${esc(origins[brand] ?? '')}</span>
        <span class="brand-price">${items.length} mẫu, từ ${money(from)}</span>
      </a></li>`;
  }).join('');
}

function renderFinder() {
  const mm = Number($('#lens-size').value);
  $('#lens-value').textContent = `${mm} mm`;
  $('#finder-grid').innerHTML = products
    .toSorted((a, b) => Math.abs(a.lens_mm - mm) - Math.abs(b.lens_mm - mm) || a.id - b.id)
    .slice(0, 4).map(cardHtml).join('');
}

function render() {
  const f = Object.fromEntries(new FormData(form));
  const words = plain(f.q).split(/\s+/).filter(Boolean);
  const found = products.filter(p => {
    const text = plain(`${p.brand} ${p.brand.replace('-', '')} ${p.model} ${p.color_code} ${p.color} ${p.material}`);
    return words.every(w => text.includes(w))
      && (!f.type || p.category === f.type)
      && (!f.brand || p.brand === f.brand)
      && (!f.size || sizes[f.size](p));
  });
  if (sorts[f.sort]) found.sort(sorts[f.sort]);

  $('#result-count').textContent = `${found.length} mẫu kính`;
  grid.innerHTML = found.slice(0, visible).map(cardHtml).join('');
  $('#empty').hidden = found.length > 0;
  more.hidden = found.length <= visible;
  more.textContent = `Xem thêm ${Math.min(PAGE, found.length - visible)} mẫu`;

  // Lưu bộ lọc vào địa chỉ để quay lại từ trang chi tiết không bị mất.
  const url = new URL(location.href);
  for (const key of fields) f[key] ? url.searchParams.set(key, f[key]) : url.searchParams.delete(key);
  history.replaceState(history.state, '', url);
}

form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('input', () => { visible = PAGE; render(); });
$('#clear').addEventListener('click', () => { form.reset(); visible = PAGE; render(); });
more.addEventListener('click', () => {
  const next = visible;
  visible += PAGE;
  render();
  grid.children[next]?.querySelector('a').focus({ preventScroll: true });
});

try {
  products = await getProducts();
  const brands = [...new Set(products.map(p => p.brand))].sort();
  form.elements.brand.append(...brands.map(b => new Option(b, b)));

  const params = new URLSearchParams(location.search);
  for (const key of fields) {
    const value = params.get(key);
    if (!value) continue;
    form.elements[key].value = value;
    if (form.elements[key].value !== value) form.elements[key].value = '';
  }

  // Ảnh trong các phần giới thiệu dẫn tới đúng sản phẩm.
  for (const link of document.querySelectorAll('a[data-model]')) {
    const p = products.find(x => x.model === link.dataset.model);
    if (!p) continue;
    link.href = `product.html?id=${p.id}`;
    const price = link.querySelector('.price');
    if (price) price.textContent = money(p.price);
  }
  renderBrands(brands);
  renderFinder();
  $('#lens-size').addEventListener('input', renderFinder);
  render();
  // Danh sách tải xong trang mới đủ dài để cuộn tới đúng chỗ.
  if (location.hash === '#san-pham') $('#san-pham').scrollIntoView({ behavior: 'instant' });
  await refreshCartCount();
} catch (err) {
  console.error(err);
  $('#result-count').textContent = '';
  $('#status').innerHTML = errorHtml(err.message);
}
