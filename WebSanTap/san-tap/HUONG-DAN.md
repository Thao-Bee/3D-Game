# Dựng một hiệu ứng cho sân tập, giống video mẫu

Đích: đặt cạnh video mẫu ở **góc mẫu** thì khó phân biệt, và ở **góc người chơi** vẫn đẹp khi xoay 360°. Người dùng chấm bằng mắt, rất khắt khe: bản trước của người khác bị chê "xấu quắc" vì hình khối trơn như nhựa, thiếu lớp, sai màu, sai nhịp. Đừng dừng ở "cũng có vẻ giống".

## Thư mục
```
san-tap/
  index.html trang.js danh-sach.js     sân tập, danh sách hiệu ứng
  hieu-ung/<mã>/chieu.js               bản đang dùng
  hieu-ung/<mã>/HO-SO.md               hồ sơ hiểu hiệu ứng + nhật ký các bản + số đo
  hieu-ung/<mã>/phien-ban/v1.js …      bản cũ, chép lại mỗi khi có bước tiến rõ
  cong-cu/ xem-mau.mjs chup.mjs so.mjs công cụ, chạy không đối số để xem cú pháp
_DotWork/mau12/                        video, khung hình, ảnh chụp. KHÔNG đưa vào git
```
Chỉ viết trong `hieu-ung/<mã của mình>/`. Không sửa tệp chung, không git, không mở Unity, không cài gói. Thiếu gì ở tệp chung thì tự viết trong tệp mình và báo lại. Trong mã và hồ sơ không ghi tên model AI. Không dùng ảnh, khung mẫu làm vân hay lớp hình: mọi vân tự vẽ bằng canvas hoặc shader.

## Bước 1. Hiểu trước khi làm (viết HO-SO.md)
Xem đoạn mẫu bằng `xem-mau.mjs` ở 8 rồi 15 hình/giây, và **khung gốc cỡ lớn** (đầu = cuối) ở mọi khoảnh khắc quan trọng, ít nhất 6 khung. Trả lời:
1. Hiệu ứng là gì, ai làm, để làm gì, câu chuyện một câu.
   Ghi cả vật thể người mẫu cầm hay mang (gậy, rìu, thương) và dựng nó.
2. Từng giai đoạn với giây chính xác: chuẩn bị, tụ lực, ra chiêu, bay, gây dame, dư âm, tan.
3. Bảng lớp, từ sau ra trước: tên; vật thể đó là gì và vì sao nó tồn tại; hình dáng tả như chỉ cho hoạ sĩ; màu tối, thân, sáng (mã đo từ khung); giây hiện, mạnh nhất, tan; cách tan; chuyển động; dựng bằng gì. Thường 8 đến 15 lớp.
4. Điểm ra chiêu, đường bay, điểm và bán kính gây dame, địch bị gì.
5. Máy quay của mẫu: vị trí, điểm nhìn, fov, có rung hay di chuyển không. Sàn: cỡ ô, màu, vùng sáng.

## Bước 2. Khớp máy quay và sân
Điền `canh` và `mau.may`, chụp `so.mjs` ở một giây chưa có hiệu ứng. Ô sàn, chân trời, vùng sáng tối, chỗ đứng của người phải trùng mẫu (lệch dưới 3% bề ngang) rồi mới làm tiếp. Máy sai thì mọi thứ sau đều sai.

## Bước 3. Dựng, so, sửa. Lặp nhiều vòng
Khối thô đúng nhịp trước, rồi từng lớp cho giống, lớp chiếm nhiều diện tích nhất trước. Mỗi vòng (chạy trong `san-tap/cong-cu/`): `node so.mjs <mã> 0.3,0.6,…` rồi **mở `so.jpg` ra nhìn**, ghi ra 3 chỗ khác nhất, sửa. Tối thiểu 8 vòng, tối đa khoảng 20. Khi đã ổn, chạy `node so.mjs <mã> deu` để so **mọi khung** và sửa khung tệ nhất.

Số đo chỉ để tìm chỗ lệch. SSIM của hiệu ứng có hạt ngẫu nhiên không bao giờ tới 0,99 dù mắt thấy giống; đừng khớp số, đừng làm mờ hình để ăn điểm. Mắt nhìn quyết định: viền ngoài, tỉ lệ lớn nhỏ, màu, độ chói, tầng lớp, nhịp.

Điều hay sai:
- Hình khối trơn: phải có mặt cắt, vân, mép nứt, sáng tối theo mặt.
- Lửa, khói, plasma vẽ bằng một nhiễu mượt: cần mặt nạ sắc, hai ba bậc màu, ăn mòn khi tan (`smoothstep(e-.05,e+.03,n)`), không mờ đều.
- Tâm trắng xoá thành quả cầu: chừa khe tối, hạ tổng sáng, tăng độ che `a`.
- Quầng sáng: khớp độ rộng và màu bằng `canh.quang`, `canh.nguong`; ánh sáng hắt xuống sàn khớp bằng `san.sang`.
- Vệt chuyển động: khung nhanh trong mẫu bị nhoè, phải có vệt kéo dài.

## Bước 4. Đưa vào chơi, xoay 360°
Cùng một chiêu chạy trong góc người chơi: bấm là ra đòn, trúng sau 0,3 đến 1,2 giây, đi lại được dưới 2,2 giây, phần còn lại chạy tiếp. Nếu mẫu không có người ra đòn hoặc có đoạn chờ lâu thì tự thêm động tác và rút ngắn ở bản chơi (`c.mau` là true khi đang soi mẫu). Địch phản ứng đúng lúc trúng. Kiểm bằng `node chup.mjs <mã> <6 giây> goc`: mở ảnh, không góc nào lộ tấm phẳng, không vật che kín màn, luôn thấy người chơi và địch. Nổ, khói: nhiều tấm quay về máy ở độ sâu khác nhau hoặc khối thật; vật rắn: lưới thật; vệt chém, vòng: mặt cong có bề dày.

Vật được gọi ra phải có tính nết và vòng đời: thế giới phản ứng trước, hiện quá cỡ rồi co lại, thở, dồn lực, đánh, chịu lực dội, tan theo bản chất.

## Khuôn một hiệu ứng
```js
export default { ten, moTa,            // moTa: một câu cho người chơi
  tuDo, het, tam, khung: [giây khựng hình], // tuDo: đi lại được; het: hết hẳn; tam: tầm tìm địch (m)
  canh: { … },                         // sân, xem dưới
  mau: { video: 'V01', t0, dai: [a, b], che: [[x0,y0,x1,y1]], dich: [[x,z],…], dich_: [x,z], anNguoi: false, nguoi: [r,g,b], dichMau: [r,g,b], may: t => ({ p:[x,y,z], n:[x,y,z], fov, lan }) },
  dung(san) { return { an(), bam(c), nguoi(t, c), may(t), ve(t, c) } } }
```
- `t0`: giây trong video ứng với t = 0. `dai`: đoạn so, tính theo giây của chiêu. `che`: ô bỏ qua (chữ, dấu bản quyền). `dich`: chỗ đứng địch ở góc mẫu ([] = không có). `mau.tuDo`: động tác người kéo dài tới giây này lúc soi mẫu. `mau.canh`: số đè lên `canh` chỉ khi soi mẫu, để sân ở góc chơi sáng dễ nhìn hơn mà góc mẫu vẫn khớp. `nguoi`, `dichMau`: nhuộm hình nhân cho giống người mẫu, chỉ lúc soi mẫu. `dich_`: tâm chiêu ở góc mẫu.
- Toạ độ: mét, y lên, người chơi ở gốc nhìn về +Z lúc soi mẫu; người cao khoảng 1,75.
- `bam(c)`: gọi một lần lúc bấm. `c = {ox,oz,og, tx,tz, xa, luc, mau}`: chỗ đứng, hướng, tâm địch, khoảng cách, giờ sân. Tính ai trúng, gọi `san.trung(e, {choang, bang, hut:{t,x,z}, hat, goc, xa, cao, mau: V(), chop:[…], tanH})`, giờ là `c.luc + giây`.
- `nguoi(t,c)` trả `{ y, z, ps }`; `ps`: `{y, cui, van, cuiDau, vaiP:[gập,dang,0], khuyuP, vaiT, khuyuT, duiP, goiP, duiT, goiT}` (rad; vaiP -1.5 là giơ ngang trước, -3 là giơ thẳng lên; nhìn ví dụ).
- `may(t)` trả `{ xa, cao, toi }` cộng vào máy người chơi. `ve(t,c)` gọi mỗi khung, vẽ lại từ đầu theo t (không tích luỹ trạng thái, vì công cụ nhảy tới giây bất kỳ). `an()` giấu hết.
- `canh`: `{ o: cỡ ô, xoay, a:[r,g,b], b:[r,g,b], ke: độ đậm kẻ, van: vân đá sần 0..2, loang: lệch sáng giữa các ô 0..1, sangO: [x,z] tâm vùng sáng, lech: [x,z] dời lưới ô, sangTam, sangBk, sangRia: vùng sáng quanh gốc, gan, xa, suong:[…]: sương, troiDuoi, troiTren, hat: đèn hắt, bong: ánh bóng, quang, nguong: quầng sáng, vien: tối viền, den, denMau: đèn chiếu nhân vật }`. Màu là giá trị 0..1 trước khi nén sáng.

Đồ nghề (`const { kho, scene, dich, cho } = san`):
- Lấy `V, S, E, kep, tron, ra, MAU, hat, vet` từ `san.kho` (`const { V, S, hat, vet } = san.kho`), không nhập từ tệp khác.
- `kho.vl(thân shader, uniforms, tuỳ chọn)`: ghi vào `o` (rgb cộng, a che). Có sẵn `vUv, vW, vN, vL` (uv, thế giới, pháp tuyến, cục bộ), vân nhiễu `N` lặp được: r mây mượt, g sợi/gân, b hạt mịn, a mây lệch. Vật đặc: `{ depthWrite:true, transparent:false, blending:0 }`. Tránh tên biến trùng từ khoá GLSL (`long`, `half`…).
- `kho.luoi(hình, vật liệu, scene, thứ_tự)`; `kho.tamMay(vl, thứ_tự, đứng)` tấm quay về máy; `kho.NAM` tấm nằm 2×2.
- `kho.vet(a, b, rộng, màu, mạnh, kiểu)` vệt; `kho.hat(p, cỡ, màu, mạnh, mềm)` đốm; tối đa 1600 và 1000 mỗi khung. `V,S,E,kep,tron,ra`: vector, smoothstep(a,b,x), lên-giữ-xuống, kẹp, trộn, ra chậm dần.
- `san.sang(x,y,z,màu,mạnh,bán kính)` đèn hắt sàn, 6 mỗi khung. `san.rung`, `san.hau.mo` nhoè toả, `san.hau.sac` tách màu rìa (thường .0004, mạnh .004), tâm nhoè `san.kho.hau.tam.set(x,y)`, `san.toi` tối nền. `san.cho(c,x,y,z)` toạ độ theo hướng đánh. `bam_(i,j)` số ngẫu nhiên cố định, nhập từ `../../../ban-mau/san-choi/san.js`.
- `../../../ban-mau/san-choi/do-nghe.js`: đá vỡ, vết nứt, sét, cột khí, khói khối, vành lan. `../../../bo-chep-mau/co.js`: cọ vẽ mặt nạ bằng canvas (`net`, `nhoe`, `ghep`, `khoi`, `saoGai`, `chum`, `set`, `chem`, `hat`, `xoay`). Được tự viết ShaderMaterial, InstancedMesh, hình khối riêng; nhập three từ `../../../vendor/three.module.js`.
- Vật liệu đứng tạo một lần trong `dung`. Tổng thêm mỗi khung nên dưới 6 ms ở 1280×720. Đèn thật của three (PointLight) chỉ thêm khi rất cần.
Ví dụ đọc hiểu: `../ban-mau/san-choi/sen-bang.js`, `hac-tinh.js`, `huyet-nguyet.js`.

## Nộp
Hồ sơ đủ, `chieu.js` chạy 0 lỗi shader, ảnh `so.jpg`, `deu-te.jpg`, `goc.jpg` mới nhất. Báo cáo dưới 15 dòng: số vòng đã sửa, số trung bình của `deu`, **ba chỗ còn khác mẫu nhất nói thật**, có gì cần thêm ở tệp chung. Không tự nói "99%".
