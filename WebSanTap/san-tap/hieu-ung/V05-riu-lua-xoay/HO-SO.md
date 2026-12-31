# V05 Rìu Lửa Xoay

**Câu chuyện:** người lực lưỡng vác rìu cháy, hút lửa vào ngực cho tới khi thân mình nung đỏ, rồi lấy cả người làm trục quay rìu chín vòng. Lửa không kịp tắt nên bám lại thành một vành dày quanh người; vòng dừng, rìu vẫn cháy, đặt lại lên vai rồi mới nguội. Đòn quét quanh thân, vừa quay vừa lao.

## Nhịp (giây chiêu = giây video - 32,4)
| Đoạn | Chiêu | Việc |
|---|---|---|
| Điềm | 0 đến 0,1 | rìu cháy sau vai, người vặn nửa thân |
| Hút | 0,10 đến 0,17 | 12 đến 14 tia cam nâu mềm co từ 2,9 m về ngực trong bốn khung |
| Chớp | 0,23 đến 0,30 | loé trắng vàng ở ngực, vệt ngang dài 4 m, gai nhọn; vòng mảnh đứt đoạn nở tới 1 m |
| Nung | 0,27 đến 0,63 | thân cháy vân cam trắng, khuỵu gối, đốm lửa quanh người, nguội từ đỏ cam về da |
| Vung | 0,70 đến 0,80 | rìu hạ qua bên phải, sát thấp, vệt đầu tiên |
| Xoay | 0,83 đến 2,20 | 69,5 độ mỗi khung (5,8 vòng/giây), trên nhìn xuống là thuận kim đồng hồ: trước, trái, sau, phải |
| Rã | 2,20 đến 2,50 | rìu chậm lại, dải ngắn dần, rách ở đuôi |
| Thu | 2,40 đến 2,95 | quỳ vung rìu lên phải, giữ, xoay lưng, đưa rìu qua đầu |
| Nguội | 3,0 đến 3,45 | rìu trên vai, lửa vàng, cam, đỏ, khói đỏ rồi tắt |

## Lớp, sau ra trước
| Lớp | Là gì, dáng | Màu đo (0..255) | Chuyển động, tan | Dựng bằng |
|---|---|---|---|---|
| Sàn, sỏi, vết cháy cũ | ô 0,63 m, chỉ sáng quanh người; sỏi và sẹo cháy bên phải là tàn dư chiêu trước | 33,33,30 / 27; xa 10 | đứng yên | sàn chung, sỏi khối (chỉ góc mẫu) |
| Ánh đỏ trên sàn | lửa hắt xuống | 109,48,33 | theo đầu rìu, tắt lúc 2,4 | đèn sàn |
| Khói xám | bụi bị cuốn, cả trong lòng vành và ngoài | 84,68,67 | trôi quanh, nhạt | tấm mềm quay về máy |
| Đĩa quét | mỗi 6 khung sinh một mặt quạt rộng 1,6 đến 2,9 m, mép ngoài sắc như dao, trong loang | vàng 231,144,16; cam 227,104,25; đỏ 169,35,28; cuối gần đen 29,1,0 | hiện bên trái, xoay 50 độ mỗi khung, vàng 4 khung, cam 1, đỏ 4 rồi mờ; mỗi mặt nghiêng một kiểu nên đỏ lòi ra ngoài | mặt vành cong, tô theo góc và tuổi |
| Dải lửa nóng | vành 1,75 đến 2,45 m; đầu chẻ hai lưỡi có khe tối, giữa trắng, rồi vàng, cam | 255,252,215 / 238,240,110 / 255,186,14 / 227,104,25 | bắt đầu sau rìu khoảng 30 độ, dài gần một vòng, đuôi thu mảnh và rách thành sợi | mặt vành cong, vân sợi dọc, ăn mòn |
| Đầu rìu | lưỡi rìu nhoè thành mảng cam có sọc ngang, trên có lưỡi lửa | 253,196,14 / 227,104,25 | quay cùng tay | mặt quạt ngắn và tấm lửa |
| Tàn lửa | vệt mảnh vàng cam dài 0,2 đến 0,4 m | 255,200,90 | văng theo tiếp tuyến, rơi dần, sống 0,2 đến 0,4 giây | vệt |
| Tia hút, chớp, vòng | xem Nhịp | 150,90,20 / trắng / 255,190,70 | co vào, loé, nở rồi đứt | tấm quay về máy |
| Lửa trên rìu | cục, vàng giữa, viền cam đỏ | 255,200,20 / 255,120,0 | bốc lên, ngả ngược hướng vung | tấm lửa ba bậc màu |

## Ra đòn
Tâm chiêu là thân người, cao 1,3 m. Bán kính gây dame 3,3 m quanh người đang lao. Địch chạm vành thì choáng, bị hất văng theo tiếp tuyến và ra ngoài.

## Máy quay và sàn
Dò tự động từ lưới ô (24 khung trước chiêu): fov 58,84, chúi 29,08 độ, cao 4,276 m, ở (0,512; 6,123), xoay lưới 1,0214, ô 0,632 m khi người cao 1,78 m. Máy đứng yên. Vòng quay khớp từ 41 khung: tâm (0; 1,3; -0,19), đầu rìu ở 2,0 m, góc 0,822 - 36,36 (t - 1,5) rad.

## Bản chơi
Nhịp giữ nguyên lúc xoay; đoạn hút lửa chạy nhanh gấp đôi (0,36 giây), đoạn thu rìu chạy nhanh gấp đôi. Vừa quay vừa lao tới 14 m, trúng từ khoảng 0,7 giây, đi lại được lúc 2,2, hết ở 3,35. Vành rộng hơn góc mẫu 1,2 đến 1,35 lần. Tay người nắm đúng cán rìu bằng phép giải hai khớp, dải quét dựng từ chính đường đi của rìu nên luôn khớp tay.

## Nhật ký
- v1 đủ lớp đúng nhịp, đúng máy. v2 lửa liền khối, tia ngắn, bỏ rìu cứng lúc xoay. v3 đĩa quét sinh đúng mỗi 6 khung. v4 đĩa nguội theo tuổi, hai lưỡi dải trơn. v5 đuôi dải thon, đĩa sống ngắn.
- v6 lửa rách nhiều tầng thay khối phẳng, quầng đỏ riêng thay quầng chung. v7 dải bám đúng đường rìu, khoảng đầu nối. v8 bản chơi sáng sàn, dải rộng hơn. v9 lửa ngả ngược hướng vung. v10 lửa nguội dần trên vai.
- v11 đĩa cam đục hơn, người nung đậm. v12 tàn lửa ôm vành, dày hơn. v13 lửa thu nhỏ khi vác vai, tàn tắt theo rìu.

- v14 (đợt 2) tia hút toả đều, chớp có quầng đỏ và gai văng, vai thu nhỏ và ửng lửa nên hết hai quả cầu đen; nung tối, vân cam ở rìa; vệt đầu cong từ tay tới rìu, ánh đỏ sau lưng; đĩa lệch tâm dần theo tuổi, mảng đen, viền đỏ thẫm; bản chơi vành rộng và dày hơn, rìu vác lệch sang bên, lửa nhỏ lại.

## Số đo (v14)
Mọi khung (103): giống 0,243 (v13 0,224), hình 0,668 (0,634), màu 0,816 (0,809), sáng 0,772 (0,700), nét 0,647 (0,607).
Thêm 2,2 đến 3,0 ms ở góc mẫu, 0,4 đến 3,6 ms ở góc chơi (1280×720, Intel UHD, trung vị 5 lượt xen kẽ).

## Còn khác mẫu
1. Người: hình nhân ghép khối, mẫu là thân cơ bắp có áo choàng, lúc xoay mẫu nhoè.
2. Khung 0,73: lửa trên rìu còn đứng, mẫu tạt ngang sau vai. Khung 0,83: dải ngắn hơn mẫu.
3. Đĩa đỏ ngoài dày và đều hơn mẫu, mảng đen còn nhạt.
4. Lúc rã (2,33) dải và tàn lửa còn lệch, chưa sửa ở đợt này.
