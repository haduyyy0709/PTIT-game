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

- **Stylized 3D Low-poly kết hợp Cartoon / Chibi** (người dùng chốt ngày 2026-12-05, thay cho phong cách Voxel / khối hộp trước đây).
- Nhân vật chibi đầu to, thân khối chắc, tay chân ngắn; màu tự nhiên; ánh sáng mềm, khối low-poly vát cạnh, không viền đen đậm. Chi tiết trong `GAME_DESIGN.md`, mục "Phong cách hình ảnh".

## Bối cảnh

- Tái hiện **bố cục thật** của campus PTIT Hà Đông (vị trí, kích thước, tỷ lệ tòa nhà, đường đi, sân, cổng).
- Khu chơi được đầu tiên, đang là khối thô: cổng chính phía nam, Sân A2 trước tháp A2, tòa A1 là dải mái phẳng sát đường, Hội trường A2 dính sườn tây A2, Hội trường A1 phía tây, cầu kính, khối A3 mái đỏ phía bắc A2, nhà ăn thấp phía tây bắc, sân bóng rổ nằm ngang phía trước chỗ KTX B5, sân bóng đá nằm dọc phía trước sân rổ, sân bóng chuyền nằm ngang trước nhà ăn và sau A2. Nhà xe sinh viên, KTX B5, B9, B14, B16 và các khu còn lại chưa dựng.
- Chi tiết bề mặt được cách điệu theo phong cách low-poly. Cách hiểu "chính xác 100%" vẫn đang chờ người dùng xác nhận (xem `GAME_DESIGN.md`).

## Lối chơi

- Đi dạo và giao lưu với người chơi khác.
- Một số khu vực có **minigame** đơn giản. Chi tiết minigame sẽ được mô tả khi bắt đầu phát triển tính năng này.
- **Không** xây/phá khối, **không** trang trí phòng.

## Quy mô và tài khoản

- Hơn 100 người chơi đồng thời trong mỗi thế giới.
- Có cả chơi khách (chỉ nhập tên) và tài khoản đăng ký tùy chọn để lưu tiến trình. Đăng nhập bằng tên đăng nhập + mật khẩu, Google hoặc Outlook (Microsoft) (mô tả ban đầu); dữ liệu khách được chuyển sang tài khoản khi đăng ký.
- Ba cấp quyền: **khách < người ngoài < sinh viên PTIT** (sinh viên xác minh email `@stu.ptit.edu.vn`). Đây là mô tả ban đầu, có thể chỉnh sửa; bảng quyền chi tiết trong `GAME_DESIGN.md`.

## Tài liệu liên quan

- `ARCHITECTURE.md`: công nghệ và cấu trúc
- `GAME_DESIGN.md`: thiết kế gameplay
- `DATABASE.md`: dữ liệu (nháp)
- `DEVELOPMENT_STATUS.md`: tiến độ
