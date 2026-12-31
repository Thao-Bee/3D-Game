# V04 Hố Đen Huyết Địa

## 1. Là gì
Một pháp sư nhỏ đứng giữa sàn gạch đêm. Hạt đen treo trước mặt hút sáng, đất vỡ thành đĩa than viền nung, thế giới chớp đảo trắng đen lúc hố đen phình, rồi huyết địa đỏ bùng lên với màn khói cao, tắt đi còn vành than. Người mẫu không cầm vũ khí. Đoạn mẫu 102,7 đến 109,6 của V04; giờ dưới đây là giờ của chiêu (giây video trừ 102,7).

## 2. Nhịp
| Giây | Việc |
|---|---|
| 0 đến 0,5 | hạt đen treo cao 0,36 m, quầng hồng tím co lại, 0,3 loé sao ngang |
| 0,5 đến 0,62 | nổ vòng trắng cam có gai, cột hồng vọt lên |
| 0,62 đến 1,93 | đĩa than bán kính 3,6 m, viền nung hồng trắng, đá và tàn bay, khói hồng mỏng dần |
| 1,935 đến 2,62 | đảo màu: nền trắng, nền đen (2,12), có dải xám (2,40), nền trắng (2,46), ngả huyết (2,565) |
| 2,62 đến 2,72 | khung màu thật: mâm đá ánh tím, sàn hắt đỏ, cột sáng |
| 2,72 đến 2,925 | huyết địa bùng, chỗ tối hoá trắng |
| 2,93 đến 5,5 | huyết địa bán kính 5,95 m, khói đỏ cuộn, sét đen vách sau, sét đỏ mép |
| 5,5 đến 6,05 | tắt: sét đỏ, tàn dọc, vòng khói xám |
| 6,05 đến 6,9 | vành than cam, mảnh đá lơ lửng rơi |

## 3. Lớp, từ sau ra trước
| Lớp | Hình và màu (tối, thân, sáng) | Cách dựng |
|---|---|---|
| Sàn gạch đêm | ô 0,8 m, #191e31 giữa, #0d0f1d rìa, tối thêm 45% sau 2,6 | sàn chung |
| Linh khí tím | dải mờ sát đất #1c0c40 | mặt nằm |
| Quầng đất | hồng tím #ff38ff, huyết #9e0921, có khe gạch | cùng mặt trên |
| Mâm đất | lưới tròn 300×25 vòng, lòng trũng, rìa đá vỡ cao tới 1 m, tô phẳng theo mặt; than, tím, huyết, tàn là bốn lớp màu trộn | lưới thật và shader |
| Màn khói, 3 lớp | mặt cong hở cao 9 đến 12 m, chỉ vẽ mặt trong: hồng #290415 #9e164f #ff6b99, đỏ #2b0105 #ff040f #ffb0b8, mảng tím khói, mảng cam | ống loe, nhiễu cuộn lên, ăn mòn theo độ cao |
| Dải mép phễu | sợi hồng cam ở đường viền | ống hai mặt, sáng theo góc nhìn |
| Đá bay | tới 230 viên, tối, đáy hắt đỏ | lưới nhân bản |
| Sét đen, sét đỏ, sét tím | gãy khúc, có nhánh, sét đen che được nền | dải nhìn về máy có độ che riêng |
| Cột sáng trên hố | trắng hồng, thuôn dần lên | dải |
| Hố đen | cầu đen viền tím; phình thành bầu dục nghiêng khi đảo màu | cầu |
| Tàn, tia, vệt | trắng hồng, cam | vet, hat |
| Đảo màu | vẽ lại cảnh vào một bản riêng, lấy ngưỡng độ sáng, phủ lên màn | tấm phủ màn, 5 kiểu |

## 4. Sát thương và bản chơi
Ném hạt đen, chạm giữa đám địch lúc 0,5 giây: choáng, hút vào tâm; bùng lúc 1,34 giây thì hất tung. Bán kính 6 m. Đi lại được từ 0,95 giây. Hàm `gio()` dồn giờ mẫu: phần đảo màu còn 0,06 giây, chỉ quanh hố, không phủ hết màn. Màn khói loe hơn góc mẫu. Hết ở 5 giây.

## 5. Máy quay
Đứng yên. Tính từ 20 đường kẻ ngang và khoảng cách kẻ dọc ở khung 103,0: cao 11,48 m, z 9,42, chúc 50,9 độ, fov 60,94; sai số dò kẻ ngang dưới 1,5 điểm ảnh trên khung 1920. Hai dải đen, chữ đáy và dấu góc trái đã che.

## Nhật ký
- v1: khối thô đúng nhịp, máy khớp, đủ giai đoạn.
- v2: đổi độ loe và mật độ khói, quầng đất riêng, đảo màu dùng độ sâu sạch (phải mở ghi độ sâu trước khi xoá), mâm có rìa trắng nóng.
- v3 (đang dùng): vân nứt than dạng đường, vành đĩa liền nét, khói hồng đậm ở chân, đoạn tắt 5,5 đến 6,05, màu đỏ ngả thẫm.
- Đo `deu` 208 khung: giống 0,177, hình 0,575, màu 0,703, sáng 0,722, nét 0,493.
- Giờ mỗi khung 1280×720 trong Chrome ẩn: nền 15,2 ms, huyết địa 20,2 ms (thêm 5), khung đảo màu 24,2 ms (thêm 9, chỉ 0,06 giây).

## Còn khác mẫu
1. Khói đỏ: mẫu có mảng tím trắng lớn cạnh mảng cam rực, tương phản mạnh; bản dựng đều màu hơn, sợi toả hơn.
2. Đĩa lần một: mẫu có tảng đất bị bốc lên ở rìa sau, khói tím như sợi ở lòng, viền dày mỏng rõ; bản dựng viền đều, tảng nhỏ.
3. Khung đảo màu 2,12 đến 2,6: mép vùng trắng của mẫu xơ, có vạch sáng dài hơn; ở 2,72 đến 2,8 màn khói mẫu hẹp hơn.
4. Hình nhân to và thô hơn người mẫu, không có viền tím; sét gãy góc hơn; hố đá tím sau lưng ở giây đầu chưa dựng.
