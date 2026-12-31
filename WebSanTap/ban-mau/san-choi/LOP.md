# Sân chơi thử chiêu thức

Mở `index.html`: phím 1 đến 4 ra chiêu, WASD đi, kéo chuột xoay 360°, lăn chuột xa gần. Có nút 0,3× và nút tự ra chiêu.

| Tệp | Việc |
|---|---|
| `san.js` | phần chung: người chơi, địch, phản ứng trúng đòn, vụ nổ, bóng, máy theo, khoá phím |
| `khanh.js` `ngoc.js` `kiem.js` `rong.js` | mỗi chiêu một tệp, số liệu giờ nằm ở `C` đầu tệp |
| `trang.js` | nút, phím, vòng vẽ, tự hạ độ nét khi máy chậm |

## Tính của từng "Khí"
| Chiêu | Mã đề | Tính, muốn làm gì với địch | Đứng chờ → dồn → lặng | Tan |
|---|---|---|---|---|
| 1. Thiên Âm Khánh | tập 206 | già, nặng, một tiếng là đủ | thở sáng tối → hút sáng, rung → tối | bay lên, tan theo tiếng |
| 2. Ngũ Ngọc Luân | C4 | lanh, háo hức như bầy ong | lượn quanh chủ → chụm lên cao, rót khí vào cầu → cầu co và sẫm | bay về vòng quanh chủ, thành đốm |
| 3. Song Kiếm Trảm Thiên | D7 | đói, nôn nóng, đòi xuống | ló mũi, run → giật ngược lên → tắt sáng | rã thành vụn vàng từ thân |
| 4. Hàn Long Phá | E4 | kiêu, nhìn đời rồi mới ra tay | lượn một vòng, dừng trên đầu → gầm → lao | chui xuống đất, để lại băng và tuyết |

## Nhịp (giây sau khi bấm)
| Chiêu | Ra đòn | Địch | Đi lại được |
|---|---|---|---|
| Ngũ Ngọc Luân | 1,18: luồng quét 60° từ phải sang trái, 0,7 giây | luồng tới đâu bị hất tới đó | 2,05 |
| Song Kiếm Trảm Thiên | 1,15: hai kiếm cắm; 1,46: mười hai kiếm con đâm lên | choáng rồi văng khỏi tâm, trong 7,2 m | 1,55 |
| Hàn Long Phá | 1,18: lao luồn qua; 2,34: đâm xuống giữa | rồng qua ai người đó hoá băng; cú cuối vỡ băng, văng | 1,50, rồng tự đánh tiếp |

## Thêm chiêu mới
Viết tệp xuất `{ ten, tuDo, het, tam, khung, dung(san) }`; `dung` trả về `{ an, bam(c), nguoi(t, c), ve(t, c), may(t) }`, rồi thêm vào danh sách `CHIEU` trong `trang.js`.
- `bam(c)`: tính sẵn ai trúng, lúc nào, gọi `san.trung(e, { choang, bang, hat, goc, xa, cao, mau })` (giờ của sân: `c.luc + giây`).
- `san.cho(c, x, y, z, ra)`: toạ độ cục bộ của lần ra chiêu, z là phía trước. `san.noTai` nổ, `san.sang` hắt đèn lên đất (tối đa 6 mỗi khung), `san.toi` làm nền tối lúc dồn lực, `san.rung` rung máy.
- Vật lớn phải tự tan khi sát ống kính (xem `distance(cameraPosition,vW)` trong `kiem.js`, `rong.js`).
- Luồng bắn thẳng theo hướng nhìn sẽ bị chính vật bắn che: đặt gốc luồng cao rồi bắn chúc xuống.

Chưa có chiêu Mộc: nó dựng cảnh và hậu kỳ riêng, phải viết lại lớp vẽ mới dùng chung sân được.
