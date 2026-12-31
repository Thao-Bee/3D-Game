# V01 Núi Lửa Phun

**Câu chuyện:** người cầm rìu nhảy bổ xuống, mặt đất nuốt cú đập một nhịp rồi trả lại bằng một miệng núi lửa đá nung; nó nguội dần, và bị gân sáng đỏ hồng ăn mòn từng tảng tới hết. Đòn diện rộng, cận thân.

## Nhịp (giây video | giây chiêu, t0 = 5,767; đập lúc 0,05)
| Đoạn | Video | Chiêu | Việc |
|---|---|---|---|
| Rơi | 5,77 | 0 | người đang rơi, áo nhoè |
| Đập | 5,80 | 0,03 | vòng lửa trắng cam rách, bán kính khoảng 1,3 m, quầng đỏ |
| Đá trồi | 5,90 | 0,13 | đá đen còn nhoè, khói đen, mảng lửa rách cháy hai bên |
| Nổ | 5,93 đến 6,1 | 0,16 đến 0,33 | cánh đá mở ra, lòng vàng cam, sàn đỏ đậm, dung nham trắng, đá bay |
| Rách | 6,1 đến 6,4 | 0,33 đến 0,6 | dung nham rách thành sợi ngoài vành, đá trên không |
| Nguội | 6,4 đến 8,6 | 0,6 đến 2,8 | lòng đá đỏ cam, lửa liếm quét trái phải, tro trắng, khe gạch đỏ |
| Tan | 8,6 đến 11,7 | 2,8 đến 5,95 | tảng trong tan trước, cánh ngoài tan sau, viền ăn mòn đỏ hồng |

## Máy và sàn (dò bằng khớp lưới ô, tương quan 0,79 đến 0,91)
fov 60, nhìn xuống khoảng 31 độ, đứng yên. Ô 0,834 m, xoay 1,712 rad. Đèn chính treo cao khoảng 6 m trên tâm chiêu, dò từ bóng đổ, nên bóng đá xoè ra. Vùng sáng tròn khoảng 9 m.

## Lớp, sau ra trước
| Lớp | Là gì, dáng | Màu đo (0..255) | Dựng bằng |
|---|---|---|---|
| Nhuộm nền | ánh nung hắt lên gạch, gờ bắt sáng | 62,5,12 / 148,33,15 / 202,62,28 | shader mặt đất |
| Bóng đổ | bóng cánh đá xoè, mép mềm dần | 23 đến 30 xám | chiếu cùng lưới đá vào bản đồ 1024 |
| Tro trắng | bụi đá văng, dày bên phải và sau | khoảng 110 xám | shader mặt đất |
| Đáy cháy, nứt | miệng đen, mạch đỏ | đen / 255,60,50 | shader mặt đất |
| Khe gạch đỏ | mép gạch hắt sáng tới lúc hết lửa | 90,30,25 | shader mặt đất |
| Vòng lửa đập đất, dung nham, sợi rách | ba pha của chất nóng tràn ra | trắng, hồng cam, đỏ | shader mặt đất |
| 13 cánh vỏ dày, mép mẻ | mặt cắt lưỡi liềm có bề dày, lưng nhiều múi, lòng lõm | ngoài 40 đến 60 xám; trong 239,163,35 rồi 200,80,55 | lưới thật, pháp tuyến phẳng |
| Tảng trong và tảng phụ 30, mảnh nung 84 | hộp bị xén nhiều mặt | như trên | lưới thật, cắt lát |
| Đá bay 66 | to 6, vừa, vụn; một phần ba cong thành vỏ; một tảng rơi nằm lại | cam, rồi xám đỏ | cùng lưới, ma trận trong một ảnh số thực |
| Lửa liếm 40 | lưỡi rách, ba bậc màu | cam, vàng, trắng | tấm quay về máy |
| Khói đen, vệt đất | che lúc đá trồi | gần đen | tấm quay về máy, vệt |
| Tia phun, gai trắng, tàn lửa, quầng | sức ép giữa miệng | vàng trắng | vệt, đốm |
| Viền ăn mòn | đường mảnh theo ngưỡng nhiễu, lõi trắng | 255,60,90 | trong shader đá, bóng tan theo |

## Bản chơi
Lấy đà 0,1 giây, bay tới, đập lúc 0,55, trúng khoảng 0,65, đi lại được lúc 1,25. Cỡ gấp 1,43 lần góc mẫu. Đứng ở phía hở của vành nên không bị đá che. Tầm 15 m, bán kính gây dame 6,8 m. Địch choáng, hất văng ra ngoài, cháy nứt hai lần; tên lớn khuỵu. Sau 1,6 giây nhịp chạy nhanh gấp rưỡi. Vùng sáng sàn rộng hơn ở góc mẫu.

## Nhật ký
- v1 khối thô đúng nhịp. v2 sàn, cánh tù, lửa to hơn. v3 hạ nền lúc nổ, mặt nung phát sáng. v4 thêm mảnh trong. v5 gai và dung nham theo hướng.
- v6 gờ gạch bắt sáng, lòng đá có mảng tối sáng. v7 lõi trắng, sợi dung nham. v8 xoay cánh trước, đá sáng xanh hơn. v9 vùng sáng riêng cho hai góc.
- v10 than nóng qua khói. v11 nhịp nở sớm hơn. v12 dung nham lan rộng. v13 hẹn lại giờ tan, giảm tải, bớt loá.
- v14 vòng lửa thay dáng sao, vệt nhoè dọc (6 bản lệch cao cùng lưới), mảnh nung chen đầy miệng, tảng phụ phía trước, tro xám, viền tan nhánh sét. v15 lửa bên gọn lại, đá vàng cam. v16 người chơi đứng ngoài vành, đèn lửa lên người giảm ở bản chơi. v17 dung nham dồn hai bên, viền tan thưa hơn. v18 bớt loá dung nham bên phải và quầng hồng.

## Số đo
Mọi khung (181), v18 (trong ngoặc là v13): giống 0,223 (0,228), hình 0,593 (0,539), màu 0,739 (0,725), sáng 0,777 (0,642), nét 0,537 (0,527). v17 nhỉnh hơn một chút (hình 0,604, sáng 0,800) nhưng dung nham bên phải cháy trắng thành mảng.
Thêm khoảng 2 đến 6 ms mỗi khung ở 1280×720, cao nhất lúc nổ (0,75 đến 1 giây). Khi máy bận, số đo từng vọt cao hơn nhiều.

## Còn khác mẫu
1. Lúc đá trồi (0,13 giây): mẫu nhoè đặc thành một khối, bản mình là các bản lệch mờ, đá phía trước vẫn rõ nét. Vòng lửa lúc đập nhỏ hơn mẫu một chút.
2. Lúc nổ: mảnh lòng miệng còn giống khối hộp, mẫu là vòm mảnh cong mỏng bắn lên; dung nham bên phải lệch ra phía trước. Đá mình vàng đều, mẫu có nhiều mảng cam và đen xen.
3. Hai cánh trước còn là mảng lớn, ít tảng gãy chồng nhau hơn mẫu.
4. Lúc tan: cánh trái còn ửng hồng cả mặt, nét gân nhiều và đều hơn; thứ tự mảng tan khác.
5. Người là hình nhân mặc váy, không phải người trần có áo choàng.
