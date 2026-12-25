// Đọc data/products.csv, tạo sqlite/seed.sql và supabase/seed.sql.
// Chạy lại mỗi khi sửa CSV: node tools/tao-seed.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const [head, ...lines] = readFileSync(new URL('data/products.csv', root), 'utf8')
  .replace(/^\uFEFF/, '').trim().split(/\r?\n/);
const cols = head.split(',');

const text = v => `'${v.replaceAll("'", "''")}'`;
const number = (v, where) => {
  if (!/^\d+$/.test(v)) throw new Error(`${where}: "${v}" không phải số`);
  return v;
};

const rows = lines.map((line, i) => {
  const cells = line.split(',');
  const where = `Dòng ${i + 2}`;
  if (line.includes('"') || cells.length !== cols.length) throw new Error(`${where}: sai số cột`);
  const p = Object.fromEntries(cols.map((c, j) => [c, cells[j].trim()]));
  for (const c of cols) if (!p[c]) throw new Error(`${where}: thiếu ${c}`);
  const image = `assets/images/products/${p.file_name}`;
  if (!existsSync(new URL(image, root))) throw new Error(`${where}: không có ảnh ${image}`);
  return '(' + [
    text(p.brand), text(p.model), text(p.color_code), text(p.category), text(p.color), text(p.material),
    ...['lens_mm', 'bridge_mm', 'temple_mm', 'price_vnd', 'list_price_vnd'].map(c => number(p[c], `${where}, ${c}`)),
    text(image), text('Liên Sơn Optical'), text(p.source_url),
  ].join(', ') + ')';
});

const sql = `-- Tạo tự động từ data/products.csv bằng tools/tao-seed.mjs. Không sửa tay.
insert into products
  (brand, model, color_code, category, color, material, lens_mm, bridge_mm, temple_mm,
   price, list_price, image_url, image_credit, source_url)
values
${rows.join(',\n')}
on conflict (brand, model, color_code) do update set
  category = excluded.category, color = excluded.color, material = excluded.material,
  lens_mm = excluded.lens_mm, bridge_mm = excluded.bridge_mm, temple_mm = excluded.temple_mm,
  price = excluded.price, list_price = excluded.list_price, image_url = excluded.image_url,
  image_credit = excluded.image_credit, source_url = excluded.source_url;
`;
for (const db of ['sqlite', 'supabase']) writeFileSync(new URL(`${db}/seed.sql`, root), sql);
console.log(`Đã tạo seed cho ${rows.length} sản phẩm`);
