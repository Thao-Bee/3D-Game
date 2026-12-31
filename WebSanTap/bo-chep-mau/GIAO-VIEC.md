# Lời giao việc mẫu

> Chép một hiệu ứng từ video mẫu, mã `<mã>`. Một subagent làm từ đầu tới cuối.
>
> 1. Lấy nhánh mới nhất. Đọc hết `WebSanTap/bo-chep-mau/HUONG-DAN.md` trước khi viết dòng nào, rồi làm đúng 6 bước, qua từng cửa.
> 2. Khung mẫu: `<thư mục khung mẫu>`, `<fps>` khung/giây, khung 0 là lúc hiệu ứng bắt đầu. Ô phải che khi đo: `<che>`.
> 3. Viết trong `<thư mục làm việc>/<mã>/`. Lệnh đo:
>    `node WebSanTap/bo-chep-mau/may-chu.mjs do --viec <thư mục làm việc> --mau <khung mẫu> --bai viec/<mã> --moc <các mốc> --ra <thư mục làm việc>/<mã>/bao-cao`
> 4. Gửi về ở **bốn lúc**, mỗi lúc một ảnh ghép và không quá 5 dòng chữ: xong `LOP.md`; xong khối thô (cửa 3); xong bước 5; xong bước 6 (kèm `moi-goc.jpg`). Không đợi trả lời, cứ làm tiếp.
> 5. Không tự chấm điểm. Không xin thêm tệp gốc của mẫu: video là đủ.

## Người duyệt soi gì
Máy đo chỉ dùng để tìm lỗi, không quyết định đậu hay rớt. Chỉ mở `bao-cao.jpg` và `moi-goc.jpg` ở bốn lúc đó. Trả về tối đa ba lỗi mỗi lần, mỗi lỗi một câu: khung nào, lớp nào, mẫu có gì mà bản dựng chưa có. Ghi vào nhật ký dưới đây.

## Nhật ký các lần giao
| Mã | Ai làm | Số vòng | Kết quả | Lỗi lặp lại, đã thêm vào HUONG-DAN |
|---|---|---|---|---|
| moc | Claude | 2 bản | người dùng: khoảng 80 | tâm nổ cháy trắng, mép thảm lá |
