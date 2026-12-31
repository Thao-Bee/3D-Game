// ?bai=viec/<mã>&moc=54,107,...  đo ở các mốc.   ?chi=mau  chỉ phân tích mẫu: đường sáng, mốc gợi ý, bảng màu.
// Thêm: n số khung mẫu, fps (60), che=x0,y0,x1,y1;... ô bỏ qua, mau=<thư mục ảnh> (mặc định /mau/), gui=1 gửi kết quả về máy chủ ghi ra tệp.
import * as D from './do.js';
const q = new URLSearchParams(location.search), $ = i => document.getElementById(i), fps = +q.get('fps') || 60, goc = q.get('mau') || '/mau/', bai = q.get('bai'), che = (q.get('che') || '').split(';').filter(Boolean).map(s => s.split(',').map(Number)); D.datChe(che);
// Ngưỡng đặt sát dưới số đo của bản Mộc 2 (người dùng chấm khoảng 80). Đạt hết nghĩa là "không kém bản 80 điểm về mặt đo được", KHÔNG phải là đẹp.
export const NG = { hinh: .52, mau: .62, sang: .72, chiTiet: .62, netVung: .48, chay: .62, viTri: .72 }, TEN = { hinh: 'vùng sáng', mau: 'màu', sang: 'lượng sáng', chiTiet: 'nét chung', netVung: 'nét vùng', chay: 'độ cháy', viTri: 'vị trí' };
const anh = async i => { const o = new Image; o.src = goc + 'f_' + String(i).padStart(4, '0') + '.jpg'; try { await o.decode(); return o; } catch { return null; } };
const f2 = x => x.toFixed(2);
async function chiMau() {
  let n = +q.get('n') || 0; if (!n) for (n = 1; n < 6000 && (await fetch(goc + 'f_' + String(n).padStart(4, '0') + '.jpg', { method: 'HEAD' })).ok; n += 60); const E = [], A = [];
  for (let i = 0; i < n; i += 2) { const a = await anh(i); if (!a) break; const d = D.doc(a); E.push(d.tong); A.push(d); }
  const doi = E.map((e, i) => i ? 1 - D.hinh(A[i - 1], A[i]) : 0), moc = doi.map((v, i) => [v, i]).filter(([v, i]) => i && v > .12 && v >= Math.max(...doi.slice(Math.max(0, i - 4), i + 5))).map(([v, i]) => ({ khung: i * 2, giay: +(i * 2 / fps).toFixed(3), doi: +v.toFixed(2), sang: Math.round(E[i]) }));
  const dinh = E.map((e, i) => [e, i]).filter(([e, i]) => e > 200 && e >= Math.max(...E.slice(Math.max(0, i - 8), i + 9))).map(([e, i]) => i * 2), xem = [...new Set([...dinh, ...moc.map(m => m.khung + 4)])].sort((a, b) => a - b).slice(0, 24), mau = [];
  for (const i of xem.slice(0, 12)) { const a = await anh(i); a && mau.push({ khung: i, mau: D.bangMau(a) }); }
  const w = 480, h = 270, c = $('c'), g = c.getContext('2d'); c.width = w * 4; c.height = h * Math.ceil(xem.length / 4) + 160; for (let j = 0; j < xem.length; j++) { const a = await anh(xem[j]); if (!a) continue; const x = j % 4 * w, y = (j / 4 | 0) * h; g.drawImage(a, x, y, w, h); g.fillStyle = '#fff'; g.font = '16px sans-serif'; g.fillText(`khung ${xem[j]} · ${f2(xem[j] / fps)} s`, x + 8, y + h - 10); }
  const y0 = c.height - 10, mx = Math.max(...E); g.strokeStyle = '#ffd36b'; g.beginPath(); E.forEach((e, i) => g.lineTo(i / E.length * c.width, y0 - e / mx * 140)); g.stroke();
  return { loai: 'mau', soKhung: E.length * 2, mocDoiManh: moc, khungNenXem: xem, bangMau: mau, chu: `Mẫu: ${E.length * 2} khung\nChỗ hình đổi mạnh (thường là lúc một lớp hiện hoặc nổ):\n${moc.map(m => `  khung ${m.khung} (${f2(m.giay)} s), đổi ${m.doi}, lượng sáng ${m.sang}`).join('\n')}\nBảng màu vùng sáng, nhiều trước ít sau:\n${mau.map(m => `  khung ${m.khung}: ${m.mau.map(x => x.ma + ' ' + Math.round(x.phan * 100) + '%').join('  ')}`).join('\n')}` };
}
const GOC = [['sau lưng', 0, 0], ['chéo sau', .8, 0], ['bên phải', PI2(1), 0], ['trước mặt', PI2(2), 0], ['bên trái', PI2(3), 0], ['trên xuống', 0, 1.25]]; function PI2(n) { return n * Math.PI / 2; }
async function mo(them) { const F = $('f'); F.src = `xem.html?bai=${bai}&chup${them}`; await new Promise((ok, ko) => { const h = setInterval(() => { if (F.contentWindow.san) { clearInterval(h); ok(); } }, 200); setTimeout(() => ko(Error('Bản dựng không mở được trong 60 giây: xem lỗi trong console')), 60000); }); return F.contentWindow; }
async function moiGoc() {
  const w = await mo('&goc=choi'), cv = w.document.getElementById('c'), L = q.get('luc').split(',').map(Number), c = $('c'), g = c.getContext('2d'), CW = 480, CV = 270, O = []; c.width = CW * GOC.length; c.height = CV * L.length;
  L.forEach((t, j) => { const S = GOC.map(([ten, a, b], i) => { Object.assign(w.CH.yaw, { a, b, r: 1 }); w.khung(t); const d = D.doc(cv); g.drawImage(cv, i * CW, j * CV, CW, CV); g.fillStyle = '#fff'; g.font = '16px sans-serif'; g.fillText(`${f2(t)} s · ${ten}`, i * CW + 8, j * CV + 20); return d.tong; }), m = Math.max(...S), y = S.map((v, i) => [v / m, GOC[i][0]]).filter(([v]) => m > 600 && v < .2); O.push({ luc: t, sang: S.map(Math.round), yeu: y.map(x => x[1]) }); });
  return { loai: 'goc', bai, loiShader: w.loi, luc: O, chu: `${bai}, bản vào game, ${GOC.length} góc\nLỗi shader: ${w.loi.length ? w.loi.join('\n') : 'không'}\n${O.map(o => `${f2(o.luc)} s  sáng ${o.sang.join(' / ')}${o.yeu.length ? '  ← gần như mất ở góc: ' + o.yeu.join(', ') + ' (thường là tấm phẳng nhìn nghiêng)' : ''}`).join('\n')}\nMở moi-goc.jpg soi từng góc: máy không thấy được hình vỡ.` };
}
async function so() {
  const F = $('f'); F.src = `xem.html?bai=${bai}&chup`; await new Promise((ok, ko) => { const h = setInterval(() => { if (F.contentWindow.san) { clearInterval(h); ok(); } }, 200); setTimeout(() => ko(Error('Bản dựng không mở được trong 60 giây: xem lỗi trong console')), 60000); });
  const w = F.contentWindow, cv = w.document.getElementById('c'), dung = i => { w.khung(i / fps); return cv; }, moc = q.get('moc').split(',').map(Number), O = [], CH = 640, CV = 360, c = $('c'), g = c.getContext('2d'); c.width = CH * 3; c.height = CV * moc.length;
  for (let j = 0; j < moc.length; j++) {
    const i = moc[j], a = await anh(i); if (!a) { O.push({ khung: i, loi: ['không có ảnh mẫu'] }); continue; }
    const m = D.doc(a), lech = []; for (let l = -8; l <= 8; l += 2) if (i + l >= 0) lech.push([D.hinh(m, D.doc(dung(i + l))), l]);
    const b = D.doc(dung(i)), k = D.so(m, b), tot = lech.reduce((x, y) => y[0] > x[0] ? y : x), L = D.loi(m, b, k, NG);
    if (tot[1] && Math.abs(tot[1]) < 8 && tot[0] - k.hinh > .05) L.unshift([.3, `lệch nhịp: hình ở đây giống mẫu nhất nếu dời ${Math.abs(tot[1])} khung (bản dựng đang ${tot[1] > 0 ? 'chậm' : 'nhanh'} hơn mẫu)`]);
    // cắt sát vùng sáng của mẫu để soi nét
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0; m.o.forEach((v, n) => { if (v > .06) { const x = n % 48 / 48, y = (n / 48 | 0) / 27; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1 / 48); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1 / 27); } }); if (x1 <= x0) { x0 = y0 = 0; x1 = y1 = 1; } const s = Math.min(1, Math.max(.3, x1 - x0 + .06, y1 - y0 + .06)), cx = Math.min(1 - s, Math.max(0, (x0 + x1 - s) / 2)), cy = Math.min(1 - s, Math.max(0, (y0 + y1 - s) / 2)), Y = j * CV;
    g.drawImage(a, cx * a.naturalWidth, cy * a.naturalHeight, s * a.naturalWidth, s * a.naturalHeight, 0, Y, CH, CV); g.drawImage(cv, cx * cv.width, cy * cv.height, s * cv.width, s * cv.height, CH, Y, CH, CV);
    g.fillStyle = '#000'; g.fillRect(CH * 2, Y, CH, CV); m.o.forEach((v, n) => { const d = b.o[n] - v, x = (n % 48 / 48 - cx) / s * CH, y = ((n / 48 | 0) / 27 - cy) / s * CV, e = CH / 48 / s; if (x < -e || x > CH || y < -e || y > CV) return; g.fillStyle = `rgb(${Math.max(0, -d) * 255 + v * 45 | 0},${v * 45 | 0},${Math.max(0, d) * 255 + v * 45 | 0})`; g.fillRect(CH * 2 + Math.max(0, x), Y + Math.max(0, y), e + 1, e + 1); });
    g.fillStyle = '#fff'; g.font = '18px sans-serif'; [`mẫu · khung ${i}`, 'bản dựng', 'đỏ = thiếu sáng, xanh = thừa sáng'].forEach((t, n) => g.fillText(t, CH * n + 10, Y + 24));
    O.push({ khung: i, diem: Object.fromEntries(Object.keys(NG).map(n => [n, +k[n].toFixed(2)])), dat: L.length === 0, loi: L.map(x => x[1]) });
  }
  const dat = O.filter(o => o.dat).length, dong = O.map(o => `khung ${o.khung} (${f2(o.khung / fps)} s) ${o.dat ? 'ĐẠT NGƯỠNG' : 'CÒN LỆCH'}  ${o.diem ? Object.entries(o.diem).map(([n, v]) => `${TEN[n]} ${f2(v)}${v < NG[n] ? '*' : ''}`).join('  ') : ''}\n${o.loi.map(x => '   - ' + x).join('\n')}`);
  return { loai: 'so', bai, soMocDat: dat, soMoc: O.length, loiShader: w.loi, moc: O, chu: `${bai}: ${dat}/${O.length} mốc đạt ngưỡng (dấu * là dưới ngưỡng)\nLỗi shader: ${w.loi.length ? w.loi.join('\n') : 'không'}\n${dong.join('\n')}` };
}
let KQ; try { KQ = q.get('chi') === 'mau' ? await chiMau() : q.get('chi') === 'goc' ? await moiGoc() : await so(); } catch (e) { KQ = { loai: 'loi', chu: 'HỎNG: ' + e.message }; }
$('k').textContent = KQ.chu; window.KQ = KQ;
if (q.has('gui')) await fetch('/ghi', { method: 'POST', body: JSON.stringify({ ...KQ, anh: KQ.loai === 'loi' ? null : $('c').toDataURL('image/jpeg', .9) }) });
