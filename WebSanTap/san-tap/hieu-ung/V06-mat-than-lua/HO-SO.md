# V06 Mắt Thần Lửa

**Câu chuyện:** người gọi giơ tay, một con mắt cổ vẽ mình ra trên vai, mở mi, dồn lửa vào con ngươi, giật vòng rồi trút một cột lửa xuống vòng trận; đất nổ suốt lúc cột còn giã, mắt nhắm lại rồi cháy tan. Video V06, giây 61,7 đến 66,5.

## Giai đoạn (giây video)
| Giây | Việc |
|---|---|
| 61,7–62,4 | Vết cháy lần bắn trước nguội dần, vòng trận mờ nằm sẵn |
| 61,97–62,28 | Tam giác lồng và vòng trong lớn từ một chấm; vòng ngoài hiện 62,10; răng bung từ trong ra 62,15–62,25 |
| 62,27–62,50 | Nét mi vẽ từ trái sang, mi trên nhấc lên, con ngươi lộ |
| 62,5–63,2 | Vòng mảnh trắng vàng co về cầu, quầng nâu loé hai lần, tàn lửa bung rồi bị hút |
| 62,8–63,7 | Cầu sáng phập phồng to dần; khí nóng cong vênh |
| 63,70–63,97 | Từng lớp giật lệch nhịp: răng 1,95 lần, vòng 1,36, tam giác 0,62 |
| 63,93–65,55 | Cột lửa; chạm đất 64,00; mảnh dần từ 65,1 |
| 63,96–66,2 | Nổ hai cụm rồi nổ dồn; khói; gai theo 12 nhịp |
| 65,56–65,88 | Mi khép, vòng bị ăn mòn từng cung |

## Lớp (sau ra trước)
| Lớp | Là gì | Màu | Dựng bằng |
|---|---|---|---|
| Vết cháy, vòng trận | đất bị đốt; dấu nhắm | đen, hồng xám; vàng đất #574010 | tấm nằm, vân canvas, bán kính 1,54 m |
| Sương đỏ | khí ấm quanh lửa | #26191C | 3 tấm rộng cộng sáng, nằm sau khói |
| Vòng ngoài | hai vành, chấm, gạch | #FFCC1A, sau 63,3 ngả #FF991A | canvas 2048 + 2 đai đứng có bề dày |
| 16 răng | chóp có sống giữa, xoay 12°/giây | như vòng | canvas 2048 |
| Tam giác lồng, trăng khuyết | khung giam con mắt | #FF540A | canvas 2048 / 1024 |
| Mắt | mi, vành lưỡi liềm, vòng dày, đồng tử | #FFCC05, nền #B3130A | công thức trong shader, mi mở được |
| Cầu, vòng mảnh, khí vênh | lửa dồn | #FFFA45; #FFF0B0; #B86640 | cầu thật, vành |
| Cột lửa | ống ba mảng màu ranh sắc | #DB3817, #FADB29, #330201 | ống nở 0,11 → 0,34 m, sợi vàng cuốn |
| Vòng khói nòng | khí bị đẩy ra | xám hồng | 2 dải trụ thấp, mỗi dải 5 sợi liền |
| Khói cục | bụi đất, 3 bậc gần nhau, hơi trong | #432C2F, #4A3135, #51373A | 190 khối gồ ghề, vẽ độ sâu trước rồi tô một lượt |
| Lửa | cục, viền cam, thủng dần | #FFFA0A, #FF6B03, #ED1205 | tối đa 700 khối, mỗi khối ba vỏ lồng nhau (vàng, cam, đỏ), quầng đỏ kiểu lấy lớn nhất |
| Gai, mảnh thoi | mảnh sắc | vàng, đỏ sẫm | chóp bốn cạnh |
| Gậy | đầu ba ngạnh than hồng, giơ khi gọi, chĩa đích lúc bắn | sẫm; đỏ cam | trụ và chóp, chỉ hiện lúc ra chiêu |

## Máy quay
Khớp tự động lên lưới ca-rô (tương quan 0,97): fov 60, cao 7,30 ô, gần như ngang. Ô lấy 0,32 m. Mắt đo từ 16 răng: tâm (-0,60; 4,59; 0,14), bán kính 1,875 m, mặt mắt vuông góc đường bắn (lệch dưới 3°). Hoạ tiết vẽ theo ảnh đã nắn thẳng. Máy mẫu đứng yên.

## Bản chơi
Hàm `EP` ép nhịp: trúng sau 0,93 giây, đi lại từ 1,35, hết 5,2. Vụ nổ to 2,15 lần, trúng trong 5,6 m, tâm nổ tự dời về chỗ địch đứng dày nhất. Sân sáng hơn bản soi mẫu (số soi mẫu nằm ở `mau.canh`). Mắt treo cao 5,9 m, các lớp giãn sâu gấp khoảng 11 lần góc mẫu để nhìn nghiêng vẫn có tầng.

## Nhật ký
v1 khối thô đúng nhịp, đúng máy. v2 bù nén sáng, quầng đỏ, gai và mảnh thoi. v3 khối gồ ghề, mắt khớp vị trí. v4 cột lửa chia dải, hai cụm nổ, kết. v5 lửa ba vỏ, khói trong, vòng khói liền, sọc đen trên cột, tan theo cung dài, gậy, sân chơi sáng.
Số đo `deu` (145 khung), v4 sang v5: giống 0,308 lên 0,339; hình 0,714 lên 0,726; màu 0,798 và 0,797; sáng 0,791 lên 0,806; nét 0,661 xuống 0,650.
Giờ vẽ 1280×720 trên Intel UHD: 19 ms lúc nổ, 15 ms lúc sân gần trống.

v6 là bản đợt 2. v7 (đợt 3): cụm nổ đầu tách thành hai vòm cục riêng, trái nhỏ phải to, hạ sát đất; quầng đỏ quanh lửa, mắt và cột rộng, đậm hơn; khói tím xám ba bậc sáng tối, bỏ khối che trước lửa. Số đo v7: giống 0,357, hình 0,717, màu 0,783, sáng 0,809, nét 0,669. Thêm cao nhất khoảng 5 ms.

## Còn khác mẫu
1. Từ 64,6 trở đi lửa mẫu có lõi vàng đặc và vụn cam mảnh toả ra; mình là các mảnh cỡ gần bằng nhau, gai dựng thẳng hơn.
2. Khói mẫu mềm, trong hơn và ôm hai bên sát đất; khói mình đậm, viền cứng hơn, nằm phía sau.
3. Cột lửa mẫu có dải vàng rộng liền suốt; phần gần mắt của mình vẫn thiên đỏ cam. Nhịp giật của vòng răng lệch một hai khung.
4. Người: chỉ có dáng tay và gậy, áo giáp vàng của mẫu không có.
