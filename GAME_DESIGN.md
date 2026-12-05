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
- **Hai vai trò người chơi:**
  - **Người ngoài:** không có mã SV/khoa/lớp, quyền hạn bị giới hạn.
  - **Sinh viên PTIT:** xác minh email trường rồi nhập mã SV, khoa, lớp; có nhiều quyền hơn.
  - Khác biệt quyền cụ thể và tên miền email trường: chưa chốt (xem câu hỏi mở).
- **Lịch sử chat:** lưu 1 ngày; có thể giảm còn 2 giờ nếu tải nặng (cấu hình được).
- **Vai trò admin/mod:** làm sau.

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
10. **Kiếm tiền:** có không, hay phi thương mại/cho cộng đồng PTIT?
11. **Thiết bị yếu nhất** cần hỗ trợ là gì?
12. **Quyền theo vai trò:** "người ngoài" bị giới hạn gì và "sinh viên PTIT" được thêm gì trong gameplay (chat, minigame, khu vực, tùy biến…)? Tên miền email trường là gì? (Chi tiết trong `DATABASE.md`.)
13. Các mục trong phần **Đề xuất** ở trên (cách vào game, điều khiển, camera, chat, emote) có được duyệt không?
