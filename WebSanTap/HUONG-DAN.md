# Làm một chiêu cho sân tập

Mỗi chiêu là đúng một file: `WebSanTap/chieu/<ma-chieu>/effect.js` (mã viết thường, không dấu, nối bằng gạch ngang). Không sửa `bo-khung/`, `vendor/` hay chiêu khác. Không dùng ảnh, mô hình, thư viện hay font tải từ ngoài: mọi hình tạo bằng mã.

Mức chuẩn về chất lượng: `chieu/cau-lua-nuot-hon/effect.js`. Hãy đọc hết trước khi làm. Chép lại được các phần dùng tốt: nhiễu fbm, `disc`, `makeRibbon`/`updateRibbon`, hạt `Points`, đèn thật đi theo cầu. Người dùng thích đúng chất đó: ánh sáng mịn, khối có chiều sâu, lửa chân thật.

## Khung mã
```js
export const meta = { id:'ma-chieu', ten:'Tên chiêu', nguoi:'Nhân vật', he:'Hoả', loai:'Chiêu E',
  giay:4.5,        // dài cả chiêu, 3 đến 9
  tha:1.2,         // giây người chơi điều khiển lại được, chiêu vẫn chạy tiếp
  bo:'vong',       // đội hình địch: vong | hang | don | dam (xem bo-khung/world.js)
  moTa:'Một câu kể chuyện của chiêu', nhip:[[0,'Gom'],[.4,'Chạm']] };
export function createEffect({THREE,scene,renderer,camera,caster,enemies,origin,seed,rng,DURATION,FPS}) {
  // dựng mọi thứ MỘT LẦN ở đây
  return { update(t, frame) {/* đặt mọi trạng thái theo t */}, dispose() {/* nếu cần */} };
}
```
Người đánh luôn đứng ở (-0.8, 0, 5.8), nhìn vào giữa sân (0,0,0).

## Luật kỹ thuật
1. **Tính theo thời gian tuyệt đối.** `update(t)` phải cho cùng một hình với cùng `t`, kể cả khi nhảy tới, nhảy lui, chạy chậm. Không cộng dồn, không `Math.random`, không `Date`; dùng `rng(seed)`.
2. **Xem được từ mọi phía.** Người chơi xoay camera 360 độ, thường nhìn từ sau lưng. Tấm quay mặt về camera phải lấy `camera.quaternion` và `camera.position` MỚI trong mỗi `update`, không lưu lúc dựng. Hình chính phải là khối 3D thật (lưới có thể tích), không phải một tấm phẳng.
3. **Trục Y lên.** Con rối cao 2,25 đơn vị; 1 mét trong kịch bản = 1,25 đơn vị. Toàn chiêu nằm trong bán kính khoảng 9 đơn vị quanh giữa sân.
4. **Con rối** có khớp: gọi `caster.pose({...})`, `enemies[i].pose({...})` mỗi khung hình (góc radian, giải thích trong `world.js`). Vũ khí: dựng lưới rồi gắn vào `caster.j.tayP` (tay phải) hoặc `tayT`. Được dời `root.position` của địch khi bị hất hay kéo, nhưng phải tính theo `t` từ vị trí gốc đã lưu. Muốn người đánh lao đi thì dùng `pose({z,y,xoay})` hoặc dời `caster.root` theo `t`; hết chiêu ở đâu, người chơi đứng ở đó.
5. **Vật liệu ShaderMaterial** kết thúc bằng `#include <tonemapping_fragment>` và `#include <colorspace_fragment>`. Lớp phát sáng dùng cộng màu; khói, đá, nước, băng dùng trộn thường. `depthWrite:false` cho lớp trong suốt. Đá, băng, gỗ, kim loại dùng `MeshStandardMaterial` hoặc shader có sáng tối, đổ bóng thật.
6. **Đèn:** 1 đến 2 `PointLight` tạo sẵn từ đầu, đổi `intensity` theo `t`. Không thêm hay bớt đèn, không đổi `visible` của đèn, không sửa đèn và sương chung. Muốn cảnh tối lại thì phủ một vòm tối trong suốt quanh sân.
7. **Nhẹ:** tối đa 160 lượt vẽ thêm so với sân trống, 6.000 hạt, 300.000 tam giác, tối đa 3 lớp trong suốt phủ hơn nửa màn hình. Gộp vật giống nhau bằng `InstancedMesh`.
8. **Dọn sạch:** ở giây cuối mọi hiệu ứng đã tan hết, sân trở lại bình thường.

## Xem và tự soi
```
export TEST_BROWSER=<đường dẫn chromium>
node WebSanTap/bo-khung/run.mjs --chieu <ma> --mode sheet --out /tmp/<ma>                      # 12 ảnh đều nhau
node WebSanTap/bo-khung/run.mjs --chieu <ma> --mode frames --frames 24,30,36 --out /tmp/<ma>-k  # khung chọn
node WebSanTap/bo-khung/run.mjs --chieu <ma> --mode sheet --cam=-2.2,4,12.5 --out /tmp/<ma>-sau # nhìn từ sau lưng
node WebSanTap/bo-khung/run.mjs --chieu <ma> --mode full --out /tmp/<ma>-phim                   # phim H.264
```
Lệnh in ra tỉ lệ điểm cháy trắng (`trang`, tính bằng %) và số lượt vẽ. Lỗi shader làm lệnh dừng.
Phải MỞ ẢNH RA XEM sau mỗi lần sửa lớn, từ cả hai góc (mặc định và sau lưng), nhất là quanh giây chạm. Tối thiểu 5 vòng xem rồi sửa.

# Luật hình ảnh

Bạn dựng VFX cho một game tu tiên 3D, nhân vật là con rối xám. Không có phim mẫu. Kịch bản chữ là chuẩn duy nhất, nên đọc hết mục CHUYỆN trước khi viết mã: mọi hình phải trả lời được "nó đang kể đoạn nào của câu chuyện".

## Phong cách
Tiên hiệp, sáng và trong, có thần thái tranh thuỷ mặc: nét to nhỏ rõ, chừa khoảng trống, khí chảy thành dòng. Hình khối thật như phim, màu sạch như tranh. Không phải pháo hoa, không phải neon cyberpunk.

## Mười luật
1. **Ba tầng hình.** Hình chính (một khối đọc được khi thu ảnh còn 160 px), hình phụ (2 đến 3 thứ đỡ cho hình chính), chi tiết nhỏ (hạt, tàn, bụi). Khoảng 60, 30, 10 phần trăm diện tích. Hình chính luôn có trước.
2. **Bốn pha.** Gom (năng lượng đi VÀO), phóng, chạm, dư âm. Trước cú mạnh nhất luôn có một nhịp lặng: chuyển động ngừng, sáng giảm.
3. **Khối phải có thể tích.** Lửa, nước, đá, băng có mặt sáng, mặt tối, viền Fresnel và chiều sâu bên trong. Dùng lưới 3D cộng shader nhiễu nhiều tầng, không dùng một tấm phẳng. Quả cầu lửa bản cloud là mức chuẩn: thấy được vân dung nham bên trong và lưỡi lửa bên ngoài.
4. **Ánh sáng chiếu ra cảnh.** Mỗi chiêu có 1 đến 2 đèn thật, đổi màu và cường độ theo nhịp chiêu, hắt lên con rối và sàn. Có vệt sáng dưới sàn đi theo vật phát sáng.
5. **Màu có bậc.** Lõi gần trắng (dưới 10% diện tích chiêu), thân là màu chính, rìa là màu tối. Tối đa 3 sắc một chiêu. Không để cả mảng cháy trắng.
6. **Không đau mắt.** Vùng gần trắng không quá 15% khung hình và không quá 0,1 giây một lần. Không quá 3 lần loé trong bất kỳ 1 giây nào. Bloom rộng nhưng nhẹ, vẫn thấy viền con rối đứng trong chiêu. Loé tắt theo đường cong mượt, không bật tắt.
7. **Chuyển động có gia tốc.** Vào nhanh ra chậm, có quán tính, đuôi đi sau thân. Cấm chuyển động đều, cấm hiện ra hay biến mất trong một khung hình, trừ khi kịch bản ghi rõ.
8. **Tan theo chất liệu.** Lửa thành tàn, nước chảy xuống, đá vụn ra, băng vỡ mặt phẳng, tơ co lại. Cấm chỉ giảm độ mờ đều cho tới hết.
9. **Đọc được trận đánh.** Luôn thấy ai đánh, đánh hướng nào, trúng ai, vùng nguy hiểm tới đâu. Con rối phản ứng đúng lúc chạm: giật, bật, khựng hoặc ngã.
10. **Dùng được cho game.** Mọi thứ chạy theo một biến thời gian, lặp lại ra đúng như cũ, dọn sạch khi hết. Mục tiêu dưới 4 ms GPU mỗi khung hình với chiêu thường, dưới 6 ms với chiêu cuối, đo trên máy thử. Nhiều hạt không thay được hình đẹp.

## Cấm
Vòng tròn phép phẳng xoay dưới chân nếu kịch bản không yêu cầu. Sợi sáng thừa không rõ là gì. Cạnh vuông của tấm ảnh lộ ra. Đuôi gãy góc nhọn. Lửa cứng như cánh hoa. Sét giống dải vải. Chữ viết, logo, hình lấy từ game khác.

## Cách làm
1. Viết 5 dòng: hình chính là gì, nhịp lặng ở giây nào, khung hình đẹp nhất ở giây nào.
2. Dựng hình chính bằng màu xám, chụp 6 thời điểm, xem hình bóng có rõ không. Chưa rõ thì chưa thêm hạt.
3. Thêm vật liệu, đèn, hình phụ, rồi cuối cùng mới là hạt.
4. Quay lại, xem từng khung hình, tự chấm theo bảng, sửa chỗ thấp điểm nhất. Lặp tới khi trên 90.

## Bảng chấm 100 điểm
Kể đúng câu chuyện và mục đích 25. Hình bóng rõ 15. Khối và vật liệu 15. Ánh sáng và màu, không chói 15. Nhịp và sức nặng 15. Tan mượt, không lỗi vẽ 10. Nhẹ máy 5.
Vi phạm mục CẤM hoặc thiếu một dòng NGHIỆM THU thì không được quá 80. Khi báo điểm, kèm số giây của khung hình yếu nhất.

## Quy ước cho sân tập (Three.js r161, WebGL2, mỗi chiêu một effect.js)
- Số mét trong kịch bản nhân 1,25 ra đơn vị cảnh. Trục Y lên. Giây 0 là lúc bấm nút, thời gian tuyệt đối, tốc độ thật trong game. Sân tập nên có nút xem chậm 0,3 lần.
- Người đánh cách giữa sân 5,9 đơn vị, nhìn vào giữa. Tâm chiêu tầm xa là giữa sân. Nếu bán kính lớn hơn sàn thì thu bán kính lại cho vừa, giữ nguyên chiều cao và nhịp.
- Người chơi xoay camera 360 độ, thường nhìn từ sau lưng nhân vật. Hình chính phải là khối 3D, đẹp từ phía sau, bên hông và trên cao. Chiêu KHÔNG được chiếm camera; câu nào nhắc máy quay thì hiểu là hình phải tự lọt khung khi nhìn từ sau lưng, vật cao thì đặt lùi xa thêm.
- Không có khúc xạ màn hình. Chỗ nào ghi khúc xạ, méo hình hay hơi nóng thì thay bằng viền Fresnel, vân gợn chạy trên mặt lưới, và một bản hình giả nằm bên trong (ví dụ bóng địch trong gương là một con rối tối màu đặt sau mặt nước).
- "Cảnh tối đi" nghĩa là giảm đèn nền theo đường cong mượt rồi trả lại đúng như cũ, không phủ tấm đen lên màn hình.
- Lá, tuyết, cỏ, bụi trong kịch bản do chính chiêu sinh ra và tự dọn.
- Đội hình và giây trả quyền điều khiển nằm ở file đề bài.

## Luật chói và nhịp (đo từ các phim người dùng ưng, chặt hơn luật 6)
- Nền rất tối. Lúc đỉnh điểm, vùng cháy trắng tối đa 4% màn hình; trên 1% không kéo dài quá 0,5 giây. Chiêu kéo dài thì dưới 1%.
- Tối đi hoặc thu nhỏ 0,1 đến 0,5 giây ngay trước cú nổ. Tương phản đó thay cho việc tăng độ sáng.
- Cú trúng ngắn 0,1 đến 0,3 giây; phần tan dài gấp 3 đến 10 lần.
- Bốn bậc màu: lõi gần trắng rất nhỏ, thân đậm màu, viền tối cùng tông, nền tối. Một tông chính, thêm nhiều nhất một màu nhấn dưới 10%.
- Hình chính đầu nhọn, độ dày thay đổi. Không dùng ống tròn đều hay viền cao su.
- Luôn có vật tối (khói, đá, vảy, nét mực) xen vật sáng để thấy khối. Tan bằng cách rách, vỡ, hoá hạt.
- Mặt đất phản ứng: ánh màu hắt sàn từ lúc gồng, nứt và bụi khi trúng, vết nguội dần 1 đến 4 giây.
- Nhiều cú liên tiếp cách nhau 0,2 đến 0,3 giây, cú cuối to nhất. Địch trúng đòn có viền sáng 0,5 đến 1 giây.

## Con số để không chói mắt (mức khởi điểm, chỉnh khi thử)
- Loé khi trúng đòn kéo dài 2 đến 4 khung hình ở 60 fps, rồi giảm ít nhất một nửa trong 0,10 đến 0,15 giây. Không chớp trắng toàn màn hình.
- Vùng có bloom của chiêu thường tối đa 10 đến 15% màn hình. Chiêu cuối không quá 25% lâu hơn 0,25 giây.
- Bão hoà: hình chính 70 đến 90%, lõi sáng nhất 20 đến 40%, khói và bụi 30 đến 55%.
- Xem ở ảnh xám: nền 20 đến 45%, con rối 35 đến 70%, khói 30 đến 60%, mép đòn đánh 75 đến 95%.
- Tối đa 3 đến 4 lớp hiệu ứng (chiêu cuối 5), không chồng quá 3 lớp bán trong suốt, vì chồng cộng sáng làm cháy trắng con rối.
- Nháy không quá 3 lần mỗi giây là ngưỡng an toàn của WCAG 2.2 mục 2.3.1; riêng đỏ bão hoà càng phải tránh nháy. Chiêu Lôi giữ dưới ngưỡng này khá xa.
(Sân không có bloom hậu kỳ: quầng sáng do chiêu tự vẽ bằng tấm mờ như cầu lửa.)
