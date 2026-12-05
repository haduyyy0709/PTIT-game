# Thiết kế game

> Chỉ những mục trong phần **Đã chốt** là quyết định của người dùng. Mục **Đề xuất** là gợi ý trong kế hoạch, chưa được duyệt. Mục **Câu hỏi mở** đang chờ người dùng trả lời.

## Đã chốt

- **Vòng chơi chính:** đi dạo, giao lưu; một số khu vực có minigame đơn giản.
- **Không** xây/phá khối, **không** trang trí phòng.
- **Bối cảnh:** tái hiện campus PTIT cơ sở Hà Đông theo bố cục thật.
- **Người chơi 16+.**
- **Chat:** từ cấm được thay bằng dấu `*`. Danh sách từ cấm phải cấu hình được; người dùng sẽ cung cấp sau.
- **Chơi trên trình duyệt**, không tải về; hỗ trợ điện thoại và máy tính.
- **Phong cách:** voxel / low-poly.
- **Quy mô:** hơn 100 người đồng thời mỗi thế giới.
- **Tài khoản:** có chơi khách (chỉ nhập tên) và tài khoản tùy chọn để lưu tiến trình.
  - Đăng nhập bằng Google, hoặc email + mật khẩu.
  - Dữ liệu khách là tạm thời và được chuyển sang tài khoản khi đăng ký.
  - Tài khoản lưu tên hiển thị, ngoại hình avatar, thông tin sinh viên (mã SV, khoa, lớp). Tạm thời không lưu vị trí cuối, điểm minigame, bạn bè (chi tiết trong `DATABASE.md`).
  - Tên hiển thị không cần duy nhất (được trùng).
- **Ba cấp quyền: khách < người ngoài < sinh viên PTIT** (xem bảng quyền bên dưới).
- **Lịch sử chat:** lưu 1 ngày; có thể giảm còn 2 giờ nếu tải nặng (cấu hình được).
- **Vai trò admin/mod:** làm sau.

## Cấp quyền người chơi

> **Mô tả ban đầu, có thể chỉnh sửa.** Người dùng đã chốt hướng đi; chi tiết sẽ còn điều chỉnh. Ô ghi **"chưa chốt"** là chưa có quyết định.

| Cấp | Ai | Cách có |
|---|---|---|
| **Khách** | Người chơi chưa đăng ký | Nhập tên + xác nhận 16+ (dự kiến); dữ liệu tạm thời |
| **Người ngoài** | Có tài khoản, không phải sinh viên PTIT | Đăng ký bằng Google hoặc email + mật khẩu |
| **Sinh viên PTIT** | Có email `@stu.ptit.edu.vn` | Nhận **mã xác minh** gửi về hộp thư trường (Outlook), nhập mã, sau đó khai mã SV, khoa, lớp |

| Quyền | Khách | Người ngoài | Sinh viên PTIT |
|---|---|---|---|
| Đi dạo khu vực công cộng | Có | Có | Có |
| Chat công khai | Có (có thời gian chờ) | Có (có thời gian chờ) | Có |
| Lưu dữ liệu lâu dài | Không (tạm thời, chuyển sang tài khoản khi đăng ký) | Có | Có |
| Vào một số khu bị hạn chế | Không¹ | **Không** | Có |
| Vào khu riêng dành cho sinh viên | Không¹ | Không | **Có** |
| Trang phục đặc biệt | Không¹ | Không | **Có** |
| Thời gian chờ giữa hai tin chat | **Khoảng 45 giây** (cấu hình được) | **Khoảng 30 giây** (cấu hình được) | Chưa chốt |
| Hạn chế riêng của khách (ngoài các mục trên) | Chưa chốt | — | — |
| Minigame | Chưa chốt | Chưa chốt | Chưa chốt |
| Quyền thêm khác của sinh viên | — | — | Sẽ bổ sung sau |

¹ Suy ra từ thứ tự "khách < người ngoài": khách không có quyền nào mà người ngoài không có. Danh sách hạn chế riêng của khách vẫn chưa chốt.

Khu nào bị hạn chế, khu nào là khu riêng của sinh viên: **chưa chốt** (phụ thuộc bố cục campus).

## Đề xuất (chưa duyệt)

- **Vào game:** nhập tên khách + xác nhận đủ 16 tuổi.
- **Điều khiển:**
  - Máy tính: WASD + chuột.
  - Điện thoại: joystick ảo bên trái, kéo màn hình bên phải để xoay camera.
- **Camera:** góc nhìn thứ ba.
- **Nhân vật:** avatar khối hộp, có bảng tên; động tác đứng/đi/chạy/nhảy.
- **Chat:** chat văn bản công khai, bong bóng chat trên đầu, chống spam (giới hạn tần suất), báo cáo/chặn người chơi.
- **Lọc từ cấm:** xử lý trên server; chuẩn hóa trước khi so khớp (hoa/thường, có/không dấu, ký tự thay thế như `0`→`o`, khoảng trắng chen giữa).
- **Emote** (vẫy tay, ngồi…).
- **Khu minigame:** đi vào vùng → hiện nút tham gia → hàng chờ → phiên chơi.
- **Tỷ lệ:** 1 khối voxel chi tiết = 0,25 m cho công trình; avatar cao khoảng 1,7 m.

## Dự định tương lai (ngoài phạm vi hiện tại)

> Ghi lại ý tưởng của người dùng để không quên. **Chưa làm, chưa thiết kế chi tiết.**

### Ví (wallet)

- Khi đăng nhập, **người ngoài nhận 10k**, **sinh viên PTIT nhận 20k** để dùng cho các dịch vụ trong game.
- Câu hỏi mở:
  1. Đây là tiền thật (VND) hay tiền ảo trong game?
  2. Nhận một lần khi đăng ký, hay nhận định kỳ (mỗi ngày/tuần/tháng…)?
  3. Dùng để mua những dịch vụ gì?
  4. Khách có được nhận gì không?

## Câu hỏi mở

1. **Khu bắt đầu cho MVP:** cổng + sân chính, tòa nhà chính, thư viện, căng tin hay khu thể thao?
2. **Minigame:** những trò nào, đặt ở khu nào (ví dụ đua chạy quanh sân, ném bóng rổ, đố vui, trốn tìm)? Có tính điểm trong phiên chơi không? (Điểm tạm thời không lưu vào tài khoản.)
3. **Vào trong nhà:** chỉ khuôn viên ngoài trời, hay vào được một số tòa (sảnh, giảng đường, thư viện)?
4. **"Chính xác 100%":** có phải là đúng bố cục + tỷ lệ + hình dáng, còn chi tiết bề mặt cách điệu voxel?
5. **Quyền sử dụng:** dự án có được PTIT cho phép/phối hợp không? Có được dùng tên, logo, biển hiệu và xin sơ đồ khuôn viên không?
6. **Tương tác với thế giới** nào quan trọng nhất (ngồi, mở cửa, chơi bóng, mua đồ căng tin…)?
7. **Tương tác giữa người chơi:** chỉ chat công khai + emote, hay cả nhắn riêng, lập nhóm, voice chat? (Danh sách bạn bè tạm thời không lưu.)
8. **Tùy biến avatar:** vài mẫu có sẵn hay tùy chỉnh chi tiết? Có đồng phục PTIT không?
9. **Ngôn ngữ giao diện:** chỉ tiếng Việt hay thêm tiếng Anh?
10. **Kiếm tiền:** có không, hay phi thương mại/cho cộng đồng PTIT? (Liên quan tới ví trong mục "Dự định tương lai".)
11. **Thiết bị yếu nhất** cần hỗ trợ là gì?
12. **Cấp quyền:** những khu nào bị hạn chế với người ngoài, khu nào là khu riêng của sinh viên? Khách bị hạn chế thêm những gì so với người ngoài? Thời gian chờ chat của sinh viên là bao nhiêu (hay không có)? Quyền với minigame theo từng cấp?
13. Các mục trong phần **Đề xuất** ở trên (cách vào game, điều khiển, camera, chat, emote) có được duyệt không?
