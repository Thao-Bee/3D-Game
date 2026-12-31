# Thiên Âm Khánh: các lớp

Bốn người đứng quanh trận gọi khánh lên trời, hai người vung chuỳ gõ, sóng âm quét dọc chiến trường, chỗ nào sóng tới thì nổ.
"Khung" là số khung của đoạn phim (25 khung/giây, khung 0 = 8:14.00). Bản dựng nối năm cảnh: 18–72, 84–94, 143–169, 169–190, 190–319.

| Lớp | Hình | Khung | Ở đâu trong mã |
|---|---|---|---|
| Vòng chân | xoáy tròn dưới chân bốn người, tám xoáy nhỏ quanh trận | 14–72 | `chan`, `VE.xoayNho` |
| Trận | vòng tròn chữ triện, nét hiện dần như đang viết | 24–72 | `tran`, `VE.trapTran` |
| Nét bùa bay | móc cong trắng bung ra ngoài | 52–72 | `bua`, `VE.netBua` |
| Lửa trận | khói xanh trắng có sợi điện, nở từ tâm rồi thủng giữa | 57–72 | `lua` (`vlNang`) |
| Khánh | chiêng đồng tím, hoa sen sáng, lõi vàng, khung cong | 58 trở đi | `taoKhanh`, `VE.matKhanh` |
| Khói tạt ống kính | khói xanh xám toả từ giữa khi vung chuỳ | 158–169 | `khoiMay` |
| Cú gõ | khói sáng bung kín mặt khánh, đổi dần thành lưới điện tím | 172,6–190 | `go` |
| Lưới điện trời | sợi tím mờ còn lại sau cú gõ | 190–236 | `luoiDien` |
| Vòng sóng âm | vòng răng cưa tím trắng quét qua máy quay | 201–262 | `song`, bảng `SONG` |
| Nổ ngọc | chân bằng, lõi trắng, thân ngọc, mép xanh tối, tan bằng ăn mòn | 193–270 | `no`, bảng `NO` |
| Mảnh văng | vệt thoi ngọc và trắng | theo từng vụ nổ | `vet` |
| Nổ cuối | lõi trắng, màn nước phun mảnh sáng tối, sương xanh lan trên đất | 270–319 | `no` cuối, `phun`, `suongDat` |
| Nạn nhân | thú, quỷ có cánh, lính chạy: bóng hình có bắt sáng từ vụ nổ | 190–319 | `bong`, bảng `THU` |
| Nền | sao băng hai phe, quân bay, lửa xa, ấn vàng | 84–319 | cuối `capNhat` |
| Hậu kỳ | nhoè toả tâm, quầng sáng sáu tầng, tách màu nhẹ | mọi khung | `xuat` |

## Còn kém phim
- Hai người gõ là hình nhân khối, tư thế cứng, không có mặt.
- Thú và quỷ là bóng phẳng; quay máy cao thì màn nước cuối lộ là tấm đứng.
- Cảnh sóng nổ thưa hơn phim: ít quân, ít khói tầm giữa, vụ nổ nhỏ hơn ở khung 196–226.
- Khói cú gõ (khung 174–178) chưa phủ kín mặt khánh như phim.

## Mốc để đo
44, 65, 88, 163, 174, 184, 205, 226, 272, 285, 305.

## Bản vào game (`../san-choi/`, phím 1)
Một người chơi, một cú liền mạch, máy xoay 360°. Số liệu đánh nằm ở `C` đầu tệp `../san-choi/khanh.js`.

| Giây | Người chơi | Phép | Địch |
|---|---|---|---|
| 0 | bấm nút, tự quay về phía địch, giơ hai tay | trận mở dưới chân, quạt báo tầm trên đất | |
| 0,16–0,62 | nhún | khánh hai mặt trồi lên trước mặt | |
| 0,56–1,02 | nhảy, vung chuỳ | | |
| 1,02 | gõ, khựng một nhịp | khói và điện bung, đợt sóng 1 | choáng, ôm đầu |
| 1,26 | rơi xuống | đợt sóng 2 | bị hất tung, ngã |
| 1,50 | chạm đất | đợt sóng 3 | nổ; tên lớn khuỵu gối |
| 1,75 | đi lại được | khánh tan lên trời | nằm, sao quay trên đầu, rồi đứng dậy |

Giờ ở cột đầu chưa tính khoảng khựng 0,07 giây. Sóng chạy 21 m/s nên địch ở xa trúng muộn hơn. Khác phim: hai người gõ thành một, nhịp 9,6 giây còn khoảng 2.
