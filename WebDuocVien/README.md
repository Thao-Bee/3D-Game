# Dược Viên Lạc Vân (bản web)

Vườn thuốc ven núi đá vôi, dựng lại bằng three.js theo bối cảnh dược viên trong phim Phàm Nhân Tu Tiên tập 148 (bản làm thử). Đi lại được, xoay 360°, ngày đêm đổi theo giờ. Khung hình phim không nằm trong repo.

## Mở trên máy
Chạy một máy chủ tĩnh ở thư mục gốc của repo (ví dụ `python -m http.server`) rồi mở `/WebDuocVien/`. Thư viện three.js dùng chung ở `../WebTheGioi/vendor/`.

## Tệp
- `dia-hinh.js`: bản đồ. Vách, núi, đường, nhà, ruộng, các hồ bậc; hàm `dat`, `nuoc` cho cao độ.
- `da.js`, `cay.js`, `dat-co.js`, `ho.js`, `la-la.js`, `nha.js`: đá, cây, đất cỏ, nước, cây thuốc lạ, nhà tranh.
- `vat-lieu.js`: ánh sáng, sương, bóng đổ, ảnh đá. `canh.js`: ghép cảnh, giờ trong ngày, hậu kỳ.
- `va-cham.js`, `nguoi.js`, `trang.js`: va chạm, nhân vật, nút bấm và máy quay.
- `hinh/`: ảnh đá, đất, lá đã đóng gói bằng `cong-cu/dong-goi.py`.

## Kiểm tra
Mở `index.html?chup` rồi dùng `khung({ ...GOC[0], an: 1 })` để chụp góc phim, `khung({ o: [x, z], m: { yaw, p, xa }, gio })` để chụp theo nhân vật, `di(giây, { x, z })` để cho nhân vật tự đi.

## Nguồn ảnh
Đều là CC0 trên OpenGameArt: "60 CC0 vegetation textures" (lá, cỏ, đất) và "50 free textures 2" (đá).
