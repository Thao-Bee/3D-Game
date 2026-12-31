# Chép một hiệu ứng từ video mẫu

Dành cho agent dựng VFX (6.2 Astra). Làm đúng thứ tự, mỗi bước có cửa dừng. Bước 1–5 là học từ mẫu; **chỉ bản qua bước 6 mới vào game được**. Kết quả phải **đứng cạnh mẫu mà vẫn ổn**, không phải "đẹp theo ý mình".

## Luật
1. Chép mẫu, không sáng tác. Không thấy lớp đó trong mẫu thì không thêm.
2. Chỉ viết trong `viec/<mã>/`. Không sửa `bo-chep-mau/`, `ban-mau/`, `vendor/`. Thiếu gì trong khung thì ghi vào `bao-cao/thieu.md`.
3. Không tự chấm điểm. Trạng thái chỉ là số của máy đo và ảnh ghép.
4. Khung hình và video mẫu của người khác không được đưa vào kho git, không gửi đi đâu.
5. **Cấm khớp số.** Không đắp đốm sáng, không chép bảng số, màu điểm ảnh hay đường viền lấy từ khung mẫu, không chạy tối ưu tự động theo máy đo. Mỗi vật sáng trong bản dựng phải là một lớp có tên trong `LOP.md`. Bản V027 của hiệu ứng tím từng làm vậy: vùng sáng 0,86 và màu 0,85 mà khói vẫn như đất sét, tia như ống nước, lại mọc thêm vệt xanh lá mẫu không có.
6. Dừng sau 12 vòng sửa ở bước 4. Chưa đạt thì nộp bản tốt nhất và ghi rõ đang vướng gì.
7. Mặt nạ tự vẽ bằng `co.js` hoặc canvas. Không tải ảnh ngoài.

## Tệp
| Tệp | Việc |
|---|---|
| `khung.js` | `tao()` cho sẵn máy quay, sàn, hạt `hat`, tia `tia`, dải `dai`, vòng `vanh`, `veMay`, đèn sàn `den`, `rungMay`, quầng sáng nhiều tầng |
| `co.js` | nét cọ `net`, nhoè `nhoe`, ghép kênh `ghep`; cọ sẵn: `khoi` khói cuộn hai tông, `saoGai` sao nổ nhiều gai, `chum` chùm tia răng cưa, `set` tia sét, `chem` dải chém, `song` tường chất lỏng, `hat` vệt cọ hất, `xoay` xoáy sàn, `tham` thảm lá. Cọ nào chưa đúng kiểu của mẫu thì chép ra `chieu.js` rồi sửa |
| `mau-trong/chieu.js` | bài trống chạy được, chép ra để bắt đầu |
| `../ban-mau/moc/` | ví dụ hoàn chỉnh, người dùng chấm khoảng 80. Đọc khi cần xem một lớp cụ thể, không cần đọc hết |
| `choi.js` | bước 6: máy xoay 360° quanh người chơi, địch phản ứng, đổi giờ chép sang giờ chơi. Ví dụ: `../ban-mau/moc/choi.js` |
| `may-chu.mjs` | `mau` phân tích mẫu, `do` đo so mẫu, `goc` chụp 6 góc của bản vào game, `xem` mở xem. Chạy không đối số để xem cú pháp |

## Bước 1. Đọc mẫu, chưa viết code
Chạy `node may-chu.mjs mau --mau <khung mẫu> --ra viec/<mã>/bao-cao`. Mở `phan-tich-mau.jpg`, rồi tự xem thêm khung ở quanh mỗi chỗ hình đổi mạnh.

Viết `viec/<mã>/LOP.md`:
- Một câu: ai làm gì, năng lượng đi từ đâu tới đâu.
- Bảng lớp, từ sau ra trước: tên, hình (tả như chỉ cho người vẽ), khung hiện, khung mạnh nhất, khung tan, cách tan, màu thân/sáng/tối, dựng bằng gì.
- 6 đến 8 **mốc**: khung mạnh nhất của từng nhịp, và ít nhất hai mốc lúc tan.

**Cửa 1:** mọi khoảng trong mẫu đều có lớp giải thích được. Thường một hiệu ứng có 8 đến 15 lớp. Ít hơn 6 là đang nhìn sót.

## Bước 2. Dò máy quay
Chép `mau-trong/` ra `viec/<mã>/`. Sửa `MAY`.
- Chân trời hoặc điểm tụ của vạch gạch cho góc chúc: `chuc = -atan((0.5 - y_chântrời) * 2 * tan(fov/2))`, y tính từ trên, 0..1.
- Người cao khoảng 1,75 đơn vị cho khoảng cách. Điểm chân và điểm cuối đường ra chiêu cho `goc` và `huong`.
- Mẫu cắt cảnh hoặc máy di chuyển: cho `MAY` là hàm `khung => ({...})`. Sàn lưới: `tao({ san: 'luoi' })`. Trời: `troi: [[r,g,b] chân, [r,g,b] đỉnh]`.
- Dựng tạm hộp xám ở chỗ người đứng, chỗ trúng và bán kính lớn nhất.

**Cửa 2:** hộp trùng mẫu trong khoảng 3% bề ngang ở hai mốc đầu và cuối. Máy quay sai thì mọi lớp sau đều sai theo.

## Bước 3. Khối thô đúng nhịp
Mỗi lớp là một hình đơn giản, đúng chỗ, đúng cỡ, đúng khung hiện và tan, màu phẳng. Chạy `do` ở mọi mốc.

**Cửa 3:** không còn dòng "lệch nhịp". `vùng sáng` và `vị trí` đạt ở ít nhất nửa số mốc.

## Bước 4. Làm từng lớp cho giống
Làm lớp **chiếm nhiều diện tích nhất ở mốc mạnh nhất** trước. Mỗi lớp cần đủ:
1. Mặt nạ có hình riêng: R hình sắc, G bản nhoè, B độ sống từng nét. Đầu nét nhọn, bề rộng thay đổi.
2. Tan bằng ăn mòn, không mờ đều: `k = a.r * smoothstep(e-.05, e+.03, a.g*.7 + fb(uv*tỉ_lệ)*.4)`, tăng `e` theo thời gian.
3. Ba bậc màu tối, thân, sáng. Bậc sáng chỉ ở phần nhỏ.
4. Chuyển động riêng: quay, trôi, giãn; không chỉ phóng to.

Sau mỗi lần sửa chạy `do` cho mốc liên quan, **mở `bao-cao.jpg` ra xem**, sửa dòng lỗi đứng đầu. Mỗi lần chỉ sửa một nguyên nhân. Bản sau kém hơn thì quay lại.

**Cửa 4:** mọi mốc đạt ngưỡng, 0 lỗi shader.

## Bước 5. Soi bằng mắt, vì máy đo không thấy hình
Máy đo mù với hình vẽ: nó không phân biệt được móc cong với gai thẳng. Trả lời từng câu bằng cách nhìn ảnh ghép, ghi vào `bao-cao/soi.md`, kèm khung hình làm chứng:
- Che tên đi, viền ngoài của từng lớp có cùng kiểu với mẫu không (móc, răng, lưỡi, giọt)?
- Có đường thẳng, vòng tròn hoàn hảo, bản sao giống hệt nhau nào mà mẫu không có?
- Bên trong vùng chói còn thấy lớp chồng lớp không, hay một mảng trắng?
- Lúc tan có rách thành mảnh, hay chỉ mờ đi?
- Quay máy sang bên (kéo chuột trong `xem.html`), có lớp nào lộ là tấm phẳng?

Mỗi câu "không ổn" thì quay lại bước 4. Hết thì nộp.

## Bước 6. Đưa vào game: đẹp từ mọi góc 360°
Mẫu quay ở một góc cố định. Trong game người chơi xoay máy tuỳ ý và bấm là phải ra chiêu. Viết `viec/<mã>/choi.js`, giữ nguyên bản chép để so. Mở bằng `xem.html?bai=viec/<mã>&goc=choi`.

**Diễn liền một cú, không cắt cảnh**
- Bảng `nhip` đổi giờ chép sang giờ chơi. Từ lúc bấm tới lúc trúng khoảng 0,3–0,9 giây; người chơi điều khiển lại sau lúc trúng khoảng 0,5 giây; phần tan chạy tiếp dưới nền.
- Bốn việc phải đọc được theo thứ tự: người chơi làm động tác gì, cái gì hiện ra ở đâu so với người, nó đi tới địch thế nào, địch bị gì. Mẫu thiếu việc nào thì tự thêm, ghi rõ trong `LOP.md`.
- Có đường nối từ người tới địch (vệt lao, tia, sóng) nhìn được từ mọi góc.
- Mỗi địch một phản ứng: ngã, lùi, bị giữ. Lúc trúng khựng hình 0,04–0,08 giây.

**"Khí" phải mãnh liệt và có hồn** (yêu cầu của người dùng)

"Khí" là vật chiêu gọi ra: pháp khí, vũ khí, thú, hình tượng. Nó là nhân vật thứ hai của chiêu, không phải đồ vật hiện lên rồi đứng đó. Trước khi dựng, ghi vào `LOP.md` một câu: *nó có tính gì, muốn làm gì với địch* (chuông: già, nặng, một tiếng là đủ; kiếm: đói, nôn nóng, rung lên đòi ra khỏi vỏ; phượng: kiêu, bay một vòng rồi mới bổ xuống). Mọi chuyển động theo câu đó.

| Lúc | Phải thấy | Không được |
|---|---|---|
| Xuất hiện | thế giới biết trước nó: đất rung, bụi và cỏ rạp, khí bị hút về một điểm, rồi hình đắp dần từ xương ra vỏ, quá cỡ một chút rồi co lại | hiện dần độ trong, phóng to từ 0 |
| Đứng chờ | thở (lên xuống, sáng tối không đều), nhịp đập trong lõi, khí chảy dọc thân và rỉ ra ở mép, phần mềm trễ sau phần cứng, hướng mặt về địch | đứng im, quay đều một tốc độ |
| Dồn lực | thu mình, lùi ngược hướng đánh, rung nhanh dần, hút sáng quanh nó làm nền tối đi, rồi **lặng 2–4 khung** | sáng dần đều rồi bắn |
| Ra đòn | tăng tốc gắt, thân bị kéo dài, để lại bóng khí đúng hình nó; người chơi bị giật theo | trôi tới đích bằng tốc độ đều |
| Va chạm | nó cũng chịu lực: dội, nứt, loé vân, tiếng ngân thành vòng sóng; địch và mặt đất mang dấu đúng hình nó | chỉ địch bị trúng, vật xuyên qua như không |
| Tan | tan theo tính của nó: chuông vỡ thành tiếng ngân, kiếm quay về vỏ, phượng rụng từng lông; phần cuối cùng còn lại là phần quan trọng nhất (mắt, lõi, chữ) | mờ đều rồi mất |

`hon(t, { hien, don, danh, tan }, nang)` trong `choi.js` cho sẵn nhịp nền: nhân `co`, `sang` vào vật, dời theo `lui`, `nhac`, `run`, dùng `khi` để đẩy hạt vào hoặc ra. Đó mới là phần thở; hình, khí chảy trên thân và cách tan vẫn phải tự làm riêng cho từng vật.

Ba lớp tối thiểu quanh mỗi vật: khí chảy **trên thân** theo đường nét của nó, khí **rỉ khỏi mép** và bị gió kéo, và **môi trường phản ứng** (sàn hắt sáng, bụi, cỏ).

**Thử hồn:** tắt hết quầng sáng và hạt, chỉ còn vật với chuyển động. Vẫn đoán được tính nó và biết nó sắp đánh thì đạt.

**Sửa lớp chỉ đẹp ở góc mẫu** (rẽ nhánh bằng `ba3d` trong `dung`)
| Lớp | Làm |
|---|---|
| gai, tia nằm trong một mặt phẳng | toả theo mặt cầu |
| cỏ, lông, mảnh xếp theo một hướng | hướng ngẫu nhiên quanh trục, rải cả bề rộng |
| khói, lõi nổ, sao | tấm quay mặt về máy, nhiều tấm ở các độ sâu khác nhau |
| tường, cánh, dải | lưới cong thật, dày hai lớp |
| pháp trận đứng | nhìn ngang thành đường mảnh là đúng, nhưng lúc đó phải có lớp khác giữ hình |
| vật chắn giữa máy và người | dời ra trước người, hoặc tắt khi máy tới gần |

**Độ chói:** hạ lõi nổ khoảng 40% cỡ. Người chơi phải luôn thấy mình và địch, trừ tối đa 0,1 giây lúc nổ.

**Cửa 6:** chạy `goc` ở 6 thời điểm. Trong `moi-goc.jpg`, từng ô phải trả lời được: người chơi ở đâu, địch ở đâu, chiêu đang làm gì. Không ô nào có tấm phẳng, vạch cắt thẳng, hoặc vật che kín màn. Chiêu có vật triệu ra thì qua thêm phép thử hồn: gửi 5 khung chờ, dồn, lặng, đánh, tan, đã tắt quầng sáng và hạt.

## Nộp
`viec/<mã>/`: `chieu.js`, `LOP.md`, `bao-cao/` gồm `bao-cao.json`, `bao-cao.jpg`, `soi.md`, `moi-goc.jpg`; và `choi.js`. Viết 5 dòng: số vòng đã sửa, mốc nào còn yếu nhất, vì sao.

## Lỗi hay gặp
| Thấy | Nguyên nhân | Sửa |
|---|---|---|
| Trông như nhựa | khối trơn, một màu, viền nhẵn | mặt nạ cọ, ba bậc màu, mép ăn mòn |
| Tâm nổ là quả cầu trắng | nhiều lớp cộng chồng nhau | tăng `a` tới .6–.9, hạ màu dưới 1.3, chừa khe tối giữa các tia |
| Vòng gió như dây thép | dải quá mảnh, hai mép cùng sắc | dải rộng hình lưỡi liềm, một mép sắc, một mép tan |
| Tường, cánh như hàng rào | gai thẳng, đều nhau | móc cong, cỡ ngẫu nhiên, khoét lỗ bầu dục, bo mép bằng nhoè rồi cắt ngưỡng |
| Cỏ, lông như bàn chải | mọc đều một hàng | gom thành bụi, giữa cao, hai bên cong ra, chừa khoảng trống |
| Khói như đất sét | khối một tông, viền trơn | `khoi`: 6–12 tấm lớn nhỏ chồng nhau, tông tối lấy từ kênh B, tan bằng `e` thành lưỡi liềm |
| Tia như ống | dải trơn đều | `chum` cuộn UV nhanh, chồng 2 lớp khác tốc độ, thêm `set` đổi seed mỗi 2–3 khung |
| Vật triệu ra như đồ trưng bày | hiện dần, đứng im, quay đều | bảng "Khí phải có hồn" ở bước 6 |
| Lớp phẳng dưới chân | chỉ có đĩa trên sàn | thêm dải dựng cao dần về đuôi |
| Vệt gấp khúc | mặt nạ co về 0 ở một đầu | giữ bề rộng tối thiểu, tắt bằng `mo` |
| Sáng quá mà vẫn đục | quầng rộng mạnh hơn lõi | hạ `quang`, tăng tương phản lõi |
| Đúng lúc nổ, sai lúc sau | mốc chỉ đặt ở đỉnh | thêm hai mốc lúc tan |
