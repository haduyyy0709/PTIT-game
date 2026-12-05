# Tình trạng phát triển

> Cập nhật file này trong **cùng PR** với mỗi thay đổi (xem `AGENTS.md`).

Cập nhật lần cuối: 2026-12-05

## Đã xong

- **Kế hoạch kỹ thuật** và đề xuất công nghệ (lưu ngoài repo, đang chờ duyệt chính thức).
- **Khung dự án client cơ bản** ([PR #1](https://github.com/haduyyy0709/PTIT-game/pull/1), **đang chờ review, chưa merge**):
  - Three.js + TypeScript + Vite trong thư mục `client/`.
  - Mặt đất voxel phẳng 48×48 ô, ánh sáng cơ bản, camera xoay quanh (chuột/cảm ứng), tự co giãn theo màn hình.
  - README tiếng Việt hướng dẫn cài đặt và chạy.

## Đang làm

- Bộ tài liệu dự án: `AGENTS.md`, `PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `GAME_DESIGN.md`, `DATABASE.md`, `DEVELOPMENT_STATUS.md` (PR này).
  - Đã ghi các quyết định về dữ liệu (2026-12-05):
    - Tài khoản lưu tên, ngoại hình, mã SV/khoa/lớp.
    - Đăng nhập Google hoặc email + mật khẩu.
    - Dữ liệu khách tạm thời, chuyển sang tài khoản khi đăng ký.
    - Chat chỉ lưu ngắn hạn.
    - Admin/mod làm sau.

## Bước tiếp theo đề xuất (chờ người dùng duyệt từng bước)

Thứ tự dưới đây chỉ là gợi ý; mỗi bước là một PR nhỏ và chỉ làm khi người dùng đồng ý.

1. Một avatar khối hộp đứng trên mặt đất.
2. Điều khiển avatar: WASD trên máy tính, joystick ảo trên điện thoại; camera góc thứ ba.
3. Server Colyseus tối thiểu + nhiều người chơi thấy nhau di chuyển.
4. Màn hình vào game: nhập tên khách + xác nhận 16+; bảng tên trên đầu.
5. Chat công khai + lọc từ cấm thay bằng `*` trên server.
6. Lint, test và CI cơ bản.

## Câu hỏi mở

- Gameplay: xem phần "Câu hỏi mở" trong `GAME_DESIGN.md`.
- Dữ liệu: xem phần "Câu hỏi mở về dữ liệu" trong `DATABASE.md` (còn mở: thông tin SV bắt buộc hay không, giới hạn email PTIT, thời hạn dữ liệu khách, quy tắc tên, cách xác nhận 16+, số ngày lưu chat, ai sửa từ cấm, quyền riêng tư).
- Công nghệ: duyệt chính thức stack server (Colyseus), Supabase và nơi đặt hosting (Việt Nam hay Singapore).
- Hạ tầng: số người chơi dự kiến lúc ra mắt và ngân sách hosting hàng tháng.
- Tư liệu campus: sơ đồ, danh sách tòa nhà, ảnh, số đo (xem kế hoạch, mục 5.3).
