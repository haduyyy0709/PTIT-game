# Tình trạng phát triển

> **Tài liệu phải được cập nhật liên tục.** Mọi PR thay đổi code, quyết định, dữ liệu hoặc phạm vi phải cập nhật file này (và các tài liệu bị ảnh hưởng) **trong cùng PR**. Quyết định mới của người dùng được ghi lại ngay. PR thiếu cập nhật tài liệu là **chưa hoàn thành** (xem `AGENTS.md`, mục 6).

Cập nhật lần cuối: 2026-12-05

## Đã xong

- **Kế hoạch kỹ thuật** và đề xuất công nghệ (lưu ngoài repo, đang chờ duyệt chính thức).
- **Khung dự án client cơ bản** ([PR #1](https://github.com/haduyyy0709/PTIT-game/pull/1), **đã merge**):
  - Three.js + TypeScript + Vite trong thư mục `client/`.
  - Mặt đất voxel phẳng 48×48 ô, ánh sáng cơ bản, camera xoay quanh (chuột/cảm ứng), tự co giãn theo màn hình.
  - README tiếng Việt hướng dẫn cài đặt và chạy.

- **Bộ tài liệu dự án** ([PR #2](https://github.com/haduyyy0709/PTIT-game/pull/2), **đã merge**): `AGENTS.md`, `PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `GAME_DESIGN.md`, `DATABASE.md`, `DEVELOPMENT_STATUS.md` và mẫu PR `.github/pull_request_template.md` có checklist "Đã cập nhật tài liệu".
  - Quy tắc bắt buộc: tài liệu được cập nhật liên tục; PR thiếu cập nhật tài liệu là chưa hoàn thành.
  - Đã ghi các quyết định về dữ liệu (2026-12-05):
    - Tài khoản lưu tên, ngoại hình, mã SV/khoa/lớp.
    - Đăng nhập: tên đăng nhập + mật khẩu, Google, Outlook (Microsoft) (mô tả ban đầu; thay cho "email + mật khẩu" trước đây).
    - Luồng đăng nhập / đăng ký và màn hình đăng nhập đầu tiên (mô tả ban đầu, trong `GAME_DESIGN.md`).
    - Đăng ký không hỏi tư cách sinh viên; ai cũng bắt đầu là người ngoài. Xác minh sinh viên bằng nút "Xác minh sinh viên" trong hồ sơ (dùng bất cứ lúc nào). Ngoại lệ: Outlook `@stu.ptit.edu.vn` là sinh viên ngay.
    - Tạo tài khoản bằng tên đăng nhập: bắt buộc email, xác minh bằng mã (email `@stu.ptit.edu.vn` → sinh viên ngay); tên đăng nhập ≤ 24 ký tự, mật khẩu ≥ 6 ký tự.
    - Tên hiển thị tách riêng, ≤ 24 ký tự, được trùng. Xác nhận 16+ khi đăng ký và khi chơi khách. Một email sinh viên một tài khoản. Có ô "Ghi nhớ đăng nhập".
    - Email đăng ký: nhà cung cấp nào cũng được, mã gửi tự động. Xác nhận 16+ chỉ là ô tích.
    - Quy tắc tên: có dấu tiếng Việt và dấu cách, không trống, không ký tự đặc biệt, lọc từ cấm.
    - Sinh viên nhập mã SV/khoa/lớp ở lần đầu vào game; tên hiện = tên hiển thị + mã SV (vd. "Hà Duy - B21DCCN123"; 24 ký tự chỉ tính phần tên; mã SV chỉ sinh viên khác thấy).
    - Dữ liệu khách tạm thời, chuyển sang tài khoản khi đăng ký.
    - Chat lưu 1 ngày, cấu hình được (có thể giảm còn 2 giờ).
    - Admin/mod làm sau.
    - Ba cấp quyền: khách < người ngoài < sinh viên PTIT (mô tả ban đầu, có thể chỉnh sửa).
      - Sinh viên xác minh email `@stu.ptit.edu.vn` bằng mã gửi về hộp thư trường.
      - Người ngoài có thời gian chờ chat khoảng 30 giây và không vào được một số khu.
      - Khách có thời gian chờ chat khoảng 45 giây.
      - Sinh viên có khu riêng và trang phục đặc biệt.
    - Ghi chú "Dự định tương lai" (ngoài phạm vi hiện tại):
      - Ví tiền ảo: nạp bằng tiền thật, không rút được; nhận một lần khi đăng ký (người ngoài 10k, sinh viên 20k); xác minh sinh viên sau được +10k.
      - Minigame: người dùng sẽ mô tả khi bắt đầu làm.

- **Nhân vật đi lại** ([PR #3](https://github.com/haduyyy0709/PTIT-game/pull/3), **đã merge**):
  - Một avatar khối hộp trên mặt đất; quay mặt theo hướng đi, vung tay chân khi đi.
  - Máy tính: WASD hoặc phím mũi tên. Thiết bị cảm ứng: joystick ảo góc dưới bên trái.
  - Camera góc thứ ba đi theo sau, vẫn kéo để xoay và lăn/chụm để phóng to; tự xoay về sau lưng khi đi tới.
  - Không đi ra ngoài mép mặt đất.
  - Không thêm thư viện mới.

- **Bảng tên trên đầu nhân vật** ([PR #4](https://github.com/haduyyy0709/PTIT-game/pull/4), **đã merge**):
  - Nhãn tên luôn quay về phía camera, to dần khi camera ở xa để vẫn đọc được; vẽ bằng một sprite và một texture nhỏ nên nhẹ trên điện thoại.
  - Tạm hiện "Người chơi" vì chưa có đăng nhập.
  - Đã chuẩn bị định dạng "Tên - MSV" (mã SV chỉ sinh viên khác thấy) để dùng khi có đăng nhập.
  - Không thêm thư viện mới.

- **Chạy và nhảy** ([PR #5](https://github.com/haduyyy0709/PTIT-game/pull/5), **đã merge**):
  - Máy tính: giữ Shift để chạy, Space để nhảy. Cảm ứng: đẩy joystick sát mép để chạy, nút "Nhảy" góc dưới bên phải.
  - Đi 3,5 m/s, chạy 7 m/s; nhảy cao khoảng 1 m theo trọng lực; tay chân vung nhanh hơn khi chạy; nhún nhẹ khi chạm đất; camera theo độ cao mượt.
  - Sửa lỗi người dùng báo: giữ Shift (chạy) thì kéo chuột không xoay được camera (OrbitControls coi Shift + kéo là "pan", mà pan đang tắt). Giờ vừa chạy vừa xoay camera được.
  - Chưa có va chạm (chưa có vật thể). Không thêm thư viện mới.

- **Cập nhật lộ trình** ([PR #6](https://github.com/haduyyy0709/PTIT-game/pull/6), **đã merge**): tư liệu campus là bước tiếp theo; multiplayer và chat để gần cuối.

- **Đổi phong cách hình ảnh** ([PR #7](https://github.com/haduyyy0709/PTIT-game/pull/7), **đã merge**): Stylized 3D Low-poly + Cartoon / Chibi thay cho Voxel. Ghi vào `PROJECT_OVERVIEW.md`, `GAME_DESIGN.md` (mục "Phong cách hình ảnh"), `ARCHITECTURE.md` (Blender → glTF, bỏ MagicaVoxel và quy tắc 0,25 m). Code đổi theo phong cách mới ở PR #8.

- **Nhân vật chibi và mặt đất low-poly** ([PR #8](https://github.com/haduyyy0709/PTIT-game/pull/8), **đã merge**):
  - Thay nhân vật khối hộp bằng nhân vật chibi low-poly theo ảnh tham khảo (khối vát cạnh, đổ bóng phẳng, không viền), tạo bằng code Three.js (`RoundedBoxGeometry` có sẵn trong Three.js, không thêm thư viện).
  - Thay mặt đất voxel bằng mặt đất low-poly màu tự nhiên (một mesh, các mặt tam giác hơi gồ ghề).
  - Đi, chạy, nhảy, bảng tên vẫn hoạt động.
  - Người dùng đã duyệt màu sáng hơn: tăng độ sáng và độ đậm của bảng màu nhân vật và mặt đất, tăng đèn trời, nắng hơi ấm hơn, sương mờ ít làm tối cảnh hơn; vẫn giữ màu tự nhiên (không neon, không pastel).
  - Người dùng đã chốt và đã duyệt (2026-12-05): chiều cao nhân vật giữ **1,7 m**, cùng tỉ lệ người thật đứng cạnh công trình đúng kích thước thật. Đã ghi vào `GAME_DESIGN.md` (mục Đã chốt và Phong cách hình ảnh) và gỡ câu hỏi mở về tỷ lệ nhân vật.

## Đang làm

- Tư liệu campus và sơ đồ mặt bằng đang được nghiên cứu ngoài repo. Chưa dựng khối thô (blockout) trong game.

## Bước tiếp theo đề xuất (chờ người dùng duyệt từng bước)

Người dùng đã chốt (2026-12-05):
- **Bước tiếp theo:** tư liệu campus PTIT Hà Đông và sơ đồ mặt bằng. Phần nghiên cứu tạm làm **ngoài repo**; khi có kết quả được duyệt mới đưa vào repo.
- **Nhiều người chơi (multiplayer) và chat để gần cuối giai đoạn phát triển**, làm cùng nhau (chat cần server).

Bước 1 và bước 5 (vị trí cuối của multiplayer + chat) đã chốt; bước 2–4 và thứ tự giữa chúng chỉ là gợi ý. Mỗi bước là một PR nhỏ và chỉ làm khi người dùng đồng ý.

1. **Tư liệu campus PTIT và sơ đồ mặt bằng** (đã chọn là bước tiếp theo; nghiên cứu ngoài repo).
2. Dựng khối thô (blockout) campus trong game theo sơ đồ đã duyệt.
3. Màn hình đăng nhập (theo luồng trong `GAME_DESIGN.md`); bảng tên hiện tên thật.
4. Lint, test và CI cơ bản (cần thêm thư viện như ESLint, Vitest: chờ người dùng duyệt).
5. **Gần cuối (đã chốt):** server Colyseus + nhiều người chơi thấy nhau di chuyển; chat công khai + lọc từ cấm thay bằng `*` trên server.

## Câu hỏi mở

- Gameplay: xem phần "Câu hỏi mở" trong `GAME_DESIGN.md`.
- Dữ liệu: xem phần "Câu hỏi mở về dữ liệu" trong `DATABASE.md` (còn mở: mã SV tự khai hay có kiểm tra, hạn chế cụ thể của khách, khu nào bị hạn chế, thời hạn mã xác minh, thời hạn dữ liệu khách, lưu chat bản gốc hay đã lọc, ai sửa từ cấm, quyền riêng tư).
- Công nghệ: duyệt chính thức stack server (Colyseus), Supabase và nơi đặt hosting (Việt Nam hay Singapore).
- Hạ tầng: số người chơi dự kiến lúc ra mắt và ngân sách hosting hàng tháng.
- Tư liệu campus: sơ đồ, danh sách tòa nhà, ảnh, số đo (xem kế hoạch, mục 5.3).
