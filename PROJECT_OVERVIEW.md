# Tổng quan dự án

## Mục tiêu

Một game casual nhiều người chơi, **chơi trực tiếp trên trình duyệt**, lấy bối cảnh khuôn viên **Học viện Công nghệ Bưu chính Viễn thông (PTIT) cơ sở Hà Đông**. Người chơi đi dạo, giao lưu với nhau và chơi minigame đơn giản ở một số khu vực.

Game thiên về giải trí; yêu cầu đồ họa và hệ thống ở mức vừa phải, không cầu kỳ.

## Đối tượng

- Người chơi **từ 16 tuổi trở lên**.

## Nền tảng

- **Chỉ chơi trên trình duyệt**: mở đường link là chơi, không tải về, không cài app, không qua App Store/Google Play.
- Chạy được trên **điện thoại và máy tính**.
- "Thêm vào màn hình chính" (PWA) chỉ là tùy chọn tiện lợi (dự kiến), không bắt buộc.

## Phong cách

- Voxel / khối hộp 3D / low-poly cách điệu.

## Bối cảnh

- Tái hiện **bố cục thật** của campus PTIT Hà Đông (vị trí, kích thước, tỷ lệ tòa nhà, đường đi, sân, cổng).
- Chi tiết bề mặt được cách điệu theo phong cách voxel. Cách hiểu "chính xác 100%" vẫn đang chờ người dùng xác nhận (xem `GAME_DESIGN.md`).

## Lối chơi

- Đi dạo và giao lưu với người chơi khác.
- Một số khu vực có **minigame** đơn giản. Loại minigame cụ thể **chưa chốt**.
- **Không** xây/phá khối, **không** trang trí phòng.

## Quy mô và tài khoản

- Hơn 100 người chơi đồng thời trong mỗi thế giới.
- Có cả chơi khách (chỉ nhập tên) và tài khoản đăng ký tùy chọn để lưu tiến trình. Đăng nhập bằng Google hoặc email + mật khẩu; dữ liệu khách được chuyển sang tài khoản khi đăng ký.
- Hai vai trò: "người ngoài" (quyền hạn chế) và "sinh viên PTIT" (xác minh email trường, nhiều quyền hơn). Khác biệt quyền cụ thể **chưa chốt**.

## Tài liệu liên quan

- `ARCHITECTURE.md`: công nghệ và cấu trúc
- `GAME_DESIGN.md`: thiết kế gameplay
- `DATABASE.md`: dữ liệu (nháp)
- `DEVELOPMENT_STATUS.md`: tiến độ
