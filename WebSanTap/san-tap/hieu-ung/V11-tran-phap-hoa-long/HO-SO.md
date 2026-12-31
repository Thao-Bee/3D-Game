# V11 Trận Pháp Hỏa Long

Người cầm rìu lớn hai lưỡi mở trận bát quái dưới chân, gọi lửa trời, xoay chém một vòng; rồng lửa ngủ trong vết chém tỉnh dậy, lượn sát đất rồi vút lên trời, để lại vết mực cháy hình trăng khuyết.
Mẫu: video V11, giây 69,6 (t = 0) đến 73,4. Hướng đánh (+Z) là bên phải màn hình.

## Nhịp (giây video)
69,82 trận bung, sét, cột lửa, vòng cung to gấp đôi rồi co lại · 69,86–70,34 nửa cầu lan · 70,07–70,40 rồng lửa trong vòng, trận nguội từ trắng vàng sang đỏ cam, ba tầng xoay ngược nhau · 70,39–70,50 sét lần hai · 70,54–70,62 trận tan · 70,63–70,96 tia phóng tới trước · 70,70–71,05 lưỡi chém vòng nghiêng · 70,70 rồng hiện sau lưng trái, 70,92 đầu ở gần máy, 71,27 ngẩng lên, 71,53 tan từ đuôi, 71,8 hết · 72,5–73,4 vết đất bị ăn mòn.

## Máy quay và sân
Giải bình phương tối thiểu từ 27 góc ô (lệch trung bình 1,1 điểm ảnh trên bề ngang 1920): p (-6,566; 4,468; -0,586), n (3,216; -1,8; 0,797), fov 45,39, máy đứng yên. Ô 1,3 m, lưới dời (3,886; -1,365). Đá sáng .12–.35, đá tối .04–.17, ngả lam.

## Lớp, từ sau ra trước
| Lớp | Là gì | Màu | Dựng bằng |
|---|---|---|---|
| Quầng nền | hơi nóng đỏ thẫm | .50 .05 .075 | 3 tấm quay về máy, đốm mềm, đèn hắt sàn |
| Bóng rồng trên sàn | đá ướt soi rồng | cam nhạt | lưới rồng lật ngược, kéo sợi (chỉ góc mẫu) |
| Tầng 1 trận | âm dương, mặt trời, vạch khắc, quạt sáng, ấn rồng | trắng vàng → cam | canvas 2048, xoay theo kim đồng hồ 75° |
| Tầng 2 | bát giác mảnh, tám quẻ, vuông, chữ phương hướng | cam → đỏ nhạt | canvas, xoay ngược 54° |
| Tầng 3 | vuông trơn, tam giác khoét chữ | đỏ nhạt | canvas, xoay 21° |
| Vết đất | mực rách ôm lõi cháy, góc 97° → 374°, bán kính 2,13 ô | mực .045 .010 .014, lõi 1 .9 .42 | shader toạ độ cực, ăn mòn |
| Rồng | một lưới nguyên con: thân, bụng, gai, bốn chân vuốt, đuôi lửa, sừng nhánh, râu, hàm, răng, bờm (`rong.js`) | 1.03 1 .6, sọc .80 .34 .07 | uốn theo đường cong bằng bảng vân trong shader |
| Vòng cung, rồng trong vòng | cùng lưới rồng, xé rách bằng nhiễu | vàng cam | xuyến + lưới |
| Cột lửa, sét, nửa cầu | lửa trời xuống lưỡi rìu, sóng ép | cam | ống, vệt, nửa cầu cắt ở mặt đất |
| Lưỡi chém | vành bán kính 2,6 m nghiêng theo pháp tuyến (-.064; 1; -.45) | trắng vàng → đỏ | ba mặt nón lồng nhau |
| Tia, que lửa, tàn | mảnh lửa văng | vàng cam | chóp dài, vệt, đốm |

## Gây dame (bản chơi)
Lưỡi chém trúng địch trong 3,6 m ở giây 0,66. Rồng lao thẳng qua đám địch: hàng rộng 4,6 m mỗi bên, trúng theo lúc đầu rồng tới (khoảng 1,1–1,4), hất bay. Đi lại được sau 1,25 giây.

## Nhật ký
v1 đủ lớp đúng nhịp. v2 rồng rực hơn, quầng đỏ, sét liền nét, sàn sáng. v3 mực rách, lõi hẹp, sọc thân rồng, rồng to dần khi lao. v4 rồng trong vòng quay ngang mặt người chơi, bỏ bóng sàn khi chơi. Bản đang dùng: sửa nhịp tan, tia, màu lúc rồng tan, quầng theo cỡ rồng khi chơi. 8 vòng sửa.
So mọi khung (111 khung): giống .168, hình .657, màu .839, sáng .898, nét .557. Số `giống` thấp vì nền sàn khác vân, người khác dáng và hạt ngẫu nhiên.

v6 (đang dùng, đợt 2, 6 vòng): rồng lõi cháy sáng viền cam đỏ, quầng đặt sau thân, đầu ngoảnh về máy (chỉ góc mẫu), mõm ngắn, hốc mắt sẫm, gai thưa và to; mảng lửa nhoè và tia hình thoi mềm ở giây 1,07 đến 1,2; mép nửa cầu mảnh; ô sàn bớt gắt; hình nhân gọn riêng cho góc mẫu; vết đất tàn nhanh hơn; khi chơi chỉ còn một ống cột lửa.
So 111 khung: giống .201, hình .654, màu .827, sáng .831, nét .571. Giờ thêm mỗi khung ở góc chơi, 1280×720: 1,6 đến 5 ms, máy đang chạy việc khác nên số dao động.

## Còn khác mẫu
1. Đầu rồng: mẫu là khối cháy trắng gần như không thấy miệng; bản dựng còn thấy hàm, răng, mặt hơi phẳng. Chân trước duỗi, mẫu co lại.
2. Giây 1,0 đến 1,07: chưa có làn khí bẻ cong ảnh và mảnh lửa vụn bên trái; mảng nhoè gọn hơn mẫu.
3. Vết đất từ giây 2,9: lõi liền và vàng hơn, mẫu đứt khúc, ngả hồng cam. Rìu lúc đứng yên khác dáng cầm của mẫu.
