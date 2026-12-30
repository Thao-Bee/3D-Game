# Game tu tiên 3D: sân thử VFX

Sân thử chiêu của ba nhân vật: Thẩm Vô Phong (Kim), Hạ Chước Hoa (Hoả), Lục Kinh Trập (Lôi).

## Mở dự án

1. Trong Unity Hub, chọn **Add project from disk** rồi chọn thư mục này. Cần Unity **6000.3.23f1**.
2. Trên menu Unity, chọn **Tu Tiên > Mở sân thử VFX**, rồi bấm **Play**.
3. Nếu cảnh bị hỏng, chọn **Tu Tiên > Dựng lại cảnh sân thử**. Lệnh này xoá cảnh cũ và dựng lại từ đầu.

## Phím điều khiển

| Phím | Việc |
|---|---|
| WASD | Chạy |
| Space hoặc Shift trái | Lướt |
| J hoặc chuột trái (khi đã khoá chuột) | Đánh thường, giữ để ra đòn nặng |
| F | Đòn nặng |
| E, giữ E | Kỹ năng, kỹ năng giữ |
| Q | Tuyệt kỹ |
| 1, 2, 3 | Đổi nhân vật |
| 4, 5, 6 | Tự diễn combo |
| Tab | Khoá hoặc thả chuột |
| Giữ chuột phải | Xoay máy quay |
| Lăn chuột (khi đã khoá chuột) | Kéo máy quay gần, xa |
| P, O | Dừng, tiến từng khung hình |
| [ và ] | Chậm lại, nhanh lên |
| R | Làm lại |
| F12 | Chụp ảnh vào `Captures` |
| F1 | Ẩn, hiện bảng điều khiển |

## Dọn rác

Đóng Unity rồi chạy `don-rac.bat`. Lệnh hiện danh sách và dung lượng, chỉ xoá khi bạn gõ `XOA`.

- `don-rac.bat xem`: chỉ xem trước.
- `don-rac.bat sau`: dọn thêm `Library`, lần mở Unity sau sẽ lâu hơn.

| Thư mục | Xoá được không |
|---|---|
| `Temp`, `Logs`, `obj`, `Captures` | Được |
| `Library` | Được, Unity tạo lại |
| `Assets/_Sandbox` (trừ README) | Được, đây là chỗ nháp |
| `_DotWork/<mã chiêu>/nhap` | Được, là bản nháp của Dot |
| `_DotWork` | Được, game vẫn chạy, nhưng mất cả bản bàn giao chưa chép vào game |
| `Assets/_Game`, `Packages`, `ProjectSettings`, `Tools` | **Không** |

## Đo hiệu năng và chụp ảnh tự động

`ArenaProbe` chỉ chạy khi có tham số `-sanThuDo <thư mục>`. Nó diễn mọi chiêu, lưu ảnh và file `do.csv`, rồi tự thoát.
