# Thế giới Vân Khê (bản web)

Vùng đầu tiên của thế giới game, dựng bằng three.js để xem và đi lại ngay trên trình duyệt. Không cần Unity. Toàn bộ hình khối và hoạ tiết do mã tạo ra, không dùng ảnh hay mô hình của ai khác.

Mở: chạy một máy chủ tĩnh ở thư mục này (ví dụ `npx serve`) rồi vào `index.html`.

| Tệp | Việc |
|---|---|
| `dia-hinh.js` | bố cục vùng: núi, sông, hồ, đường, nền phẳng, mép thềm đất; sửa bản đồ ở đây |
| `vat-lieu.js` | ánh sáng, bóng, sương, Hắc Vụ, đèn, hoạ tiết đá và mây, lá |
| `da.js` `cay.js` `dat-co.js` `nuoc-troi.js` | vách đá, cây, cỏ và hoa, nước, thác, trời |
| `nha.js` | làng, tông môn, cầu, đèn đá, tế đàn, cổng Vạn Thảo Cốc |
| `nguoi.js` `va-cham.js` | con rối, đi, nhảy, lượn, ngự kiếm; sàn và tường |
| `the-gioi.js` | ráp cảnh, bảng màu theo giờ, bóng đổ, loé sáng |
| `trang.js` | phím, máy quay, bản đồ, tự hạ độ nét khi máy chậm |

`index.html?chup` không tự chạy, chỉ vẽ khi gọi `khung({ o:[x,z], m:{yaw,p,xa}, gio })`; dùng để chụp kiểm tra.

Hiệu ứng chiêu thức sau này gắn vào `W.sc` (cảnh) và `W.ng.st` (chỗ đứng, hướng của người chơi).
