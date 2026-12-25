// Server nhỏ để xem web trên máy: node tools/server.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = normalize(fileURLToPath(new URL('../', import.meta.url)));
const port = 5173;
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.sql': 'text/plain', '.csv': 'text/csv',
};

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = join(root, path.endsWith('/') ? path + 'index.html' : path);
    if (!file.startsWith(root) || file.includes(`${sep}.`)) throw new Error('Không được phép');
    const type = types[extname(file)] ?? 'application/octet-stream';
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': /^(text|image\/svg)/.test(type) ? `${type}; charset=utf-8` : type,
      'Cache-Control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Không tìm thấy');
  }
}).listen(port, '127.0.0.1', () => console.log(`Mở http://localhost:${port}`));
