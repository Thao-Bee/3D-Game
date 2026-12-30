// Quét chieu/*/effect.js, đọc meta, ghi danh-sach.js cho sân tập. Tình trạng nghiệm thu nằm trong trang-thai.json.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), tt = JSON.parse(fs.readFileSync(path.join(dir, 'trang-thai.json'), 'utf8')), ds = [];
for (const id of fs.readdirSync(path.join(dir, 'chieu'))) {
  const f = path.join(dir, 'chieu', id, 'effect.js'); if (!fs.existsSync(f) || !tt[id]) continue;
  const { meta } = await import(pathToFileURL(f).href);
  ds.push({ id, ten: meta.ten, nguoi: meta.nguoi, he: meta.he, loai: meta.loai, giay: meta.giay, moTa: meta.moTa, ...tt[id], anh: fs.existsSync(path.join(dir, 'chieu', id, 'anh.jpg')) });
}
ds.sort((a, b) => (a.thuTu ?? 99) - (b.thuTu ?? 99) || a.id.localeCompare(b.id));
fs.writeFileSync(path.join(dir, 'danh-sach.js'), 'export default ' + JSON.stringify(ds, null, 1) + ';\n'); console.log(ds.length + ' chiêu');
