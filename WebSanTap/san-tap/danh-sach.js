// Danh sách hiệu ứng của sân tập. chua: 1 = đang dựng, hiện mờ, chưa chọn được. Thêm một hiệu ứng = thêm một dòng. Tệp chỉ được tải khi người dùng chọn.
export const BO = [
  { ma: 'mau12', ten: '12 video mẫu', ds: [
    { ma: 'V01-nui-lua-phun', ten: 'V01 Núi Lửa Phun', tep: './hieu-ung/V01-nui-lua-phun/chieu.js' },
    { ma: 'V02-vong-lua-xoay', ten: 'V02 Vòng Lửa Xoáy', chua: 1, tep: './hieu-ung/V02-vong-lua-xoay/chieu.js' },
    { ma: 'V03-bang-tinh-no', ten: 'V03 Băng Tinh Nổ', tep: './hieu-ung/V03-bang-tinh-no/chieu.js' },
    { ma: 'V04-ho-den-huyet-dia', ten: 'V04 Hố Đen Huyết Địa', chua: 1, tep: './hieu-ung/V04-ho-den-huyet-dia/chieu.js' },
    { ma: 'V05-riu-lua-xoay', ten: 'V05 Rìu Lửa Xoay', chua: 1, tep: './hieu-ung/V05-riu-lua-xoay/chieu.js' },
    { ma: 'V06-mat-than-lua', ten: 'V06 Mắt Thần Lửa', tep: './hieu-ung/V06-mat-than-lua/chieu.js' },
    { ma: 'V07-huyet-cau-no-hoa', ten: 'V07 Huyết Cầu Nở Hoa', chua: 1, tep: './hieu-ung/V07-huyet-cau-no-hoa/chieu.js' },
    { ma: 'V08-bang-loi-ba-phat', ten: 'V08 Băng Lôi Ba Phát', chua: 1, tep: './hieu-ung/V08-bang-loi-ba-phat/chieu.js' },
    { ma: 'V09-tu-hoa-tran', ten: 'V09 Tử Hoa Trận', chua: 1, tep: './hieu-ung/V09-tu-hoa-tran/chieu.js' },
    { ma: 'V10-tu-loi-dan', ten: 'V10 Tử Lôi Đàn', chua: 1, tep: './hieu-ung/V10-tu-loi-dan/chieu.js' },
    { ma: 'V11-tran-phap-hoa-long', ten: 'V11 Trận Pháp Hoả Long', chua: 1, tep: './hieu-ung/V11-tran-phap-hoa-long/chieu.js' },
    { ma: 'V12-loc-lua', ten: 'V12 Lốc Lửa', chua: 1, tep: './hieu-ung/V12-loc-lua/chieu.js' },
  ] },
  { ma: 'ue5', ten: 'Sàn đá (UE5)', phong: 1, ds: [
    { ma: 'sen-bang', ten: 'Sen Băng', tep: '../ban-mau/san-choi/sen-bang.js' }, { ma: 'loi-hanh', ten: 'Lôi Hành', tep: '../ban-mau/san-choi/loi-hanh.js' }, { ma: 'hac-tinh', ten: 'Hắc Tinh', tep: '../ban-mau/san-choi/hac-tinh.js' }, { ma: 'huyet-nguyet', ten: 'Huyết Nguyệt Đao', tep: '../ban-mau/san-choi/huyet-nguyet.js' }] },
  { ma: 'molan', ten: 'Mộ Lan', phong: 0, ds: [
    { ma: 'khanh', ten: 'Thiên Âm Khánh', tep: '../ban-mau/san-choi/khanh.js' }, { ma: 'ngoc', ten: 'Ngũ Ngọc Luân', tep: '../ban-mau/san-choi/ngoc.js' }, { ma: 'kiem', ten: 'Song Kiếm Trảm Thiên', tep: '../ban-mau/san-choi/kiem.js' }, { ma: 'rong', ten: 'Hàn Long Phá', tep: '../ban-mau/san-choi/rong.js' }] },
];
