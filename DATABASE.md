# Cơ sở dữ liệu

> Chưa có code, chưa có database. Phần **Đã chốt** là quyết định của người dùng. Các bảng và trường cụ thể vẫn là **NHÁP, CHƯA CHỐT**: tên bảng, kiểu dữ liệu và cách tổ chức có thể đổi khi bắt đầu làm.

## Đã chốt (2026-12-05)

- **Tài khoản đăng ký lưu:**
  - tên hiển thị;
  - ngoại hình avatar;
  - thông tin sinh viên: mã sinh viên, khoa, lớp (chỉ với vai trò "sinh viên PTIT", xem dưới).
- **Tạm thời KHÔNG lưu:** vị trí cuối cùng trong game, điểm minigame, danh sách bạn bè.
- **Đăng nhập:** Google, và email + mật khẩu.
- **Khách:** dữ liệu tạm thời; khi đăng ký tài khoản thì dữ liệu khách được chuyển sang tài khoản.
- **Hai vai trò người chơi:**
  - **Người ngoài:** không có mã SV/khoa/lớp, quyền hạn bị giới hạn.
  - **Sinh viên PTIT:** phải xác minh email trường, sau đó nhập mã SV, khoa, lớp; có nhiều quyền hơn.
  - Khác biệt quyền cụ thể và tên miền email trường: **chưa chốt**.
- **Tên hiển thị:** không cần duy nhất (được trùng tên).
- **Lịch sử chat:** lưu **1 ngày**. Nếu tải quá nặng có thể giảm xuống **2 giờ**, nên thời gian lưu phải **cấu hình được** (không viết cứng trong code).
- **Từ cấm:** thay bằng `*`, danh sách cấu hình được.
- **Vai trò quản trị viên/điều hành viên (admin/mod):** để sau, chưa đưa vào schema.

## Công nghệ dự kiến

- **Supabase**: Postgres + Auth (dự kiến, chưa duyệt chính thức). Supabase Auth hỗ trợ sẵn Google, email + mật khẩu và đăng nhập ẩn danh cho khách.
- Chỉ game server được ghi dữ liệu game (chống gian lận); client không ghi trực tiếp.
- Game server xác thực JWT khi người chơi vào phòng.

## Khách và tài khoản

- **Khách** (dự kiến): nhập tên + xác nhận 16+ → nhận phiên ẩn danh tạm thời, lưu trong trình duyệt.
- **Đăng ký** (đã chốt): liên kết Google hoặc email + mật khẩu vào chính phiên khách đó, nên dữ liệu khách (tên, ngoại hình) chuyển sang tài khoản mà không mất.

## Bảng dự kiến (nháp)

### `players`: người chơi

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid | Khóa chính, trùng với id của Supabase Auth |
| `display_name` | text | Tên hiển thị; **không unique**; quy tắc độ dài/ký tự: chưa chốt |
| `is_guest` | boolean | `true` khi chưa đăng ký |
| `role` | text | `outsider` (người ngoài) hoặc `ptit_student` (sinh viên PTIT) |
| `age_confirmed_16` | boolean | Đã xác nhận đủ 16 tuổi; cách xác nhận: chưa chốt |
| `school_email` | text | Email trường đã xác minh; chỉ có ở `ptit_student` |
| `school_email_verified_at` | timestamptz | Thời điểm xác minh email trường |
| `student_id` | text | Mã sinh viên; chỉ có ở `ptit_student` |
| `faculty` | text | Khoa; chỉ có ở `ptit_student` |
| `class_name` | text | Lớp; chỉ có ở `ptit_student` |
| `created_at` | timestamptz | |
| `last_seen_at` | timestamptz | Dùng để dọn dữ liệu khách hết hạn |

### `player_appearance`: ngoại hình avatar

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `player_id` | uuid | Khóa ngoại → `players.id` |
| `data` | jsonb | Cấu trúc phụ thuộc mức tùy biến avatar (chưa chốt) |

### `chat_messages`: lịch sử chat ngắn hạn

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint | |
| `player_id` | uuid | Người gửi |
| `room_id` | text | Phòng/thế giới |
| `text` | text | Nội dung sau khi đã lọc từ cấm (lưu bản gốc hay bản đã lọc: chưa chốt) |
| `created_at` | timestamptz | Tin cũ hơn thời gian lưu (mặc định 1 ngày, cấu hình được, có thể giảm còn 2 giờ) bị xóa tự động |

### `banned_words`: danh sách từ cấm

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint | |
| `word` | text | Từ hoặc cụm từ |
| `created_at` | timestamptz | |

Cách lưu (bảng trong database như trên, hay file cấu hình) còn là dự kiến.

### Để sau (chưa đưa vào schema)

- Vai trò admin/mod và quyền sửa danh sách từ cấm (đã chốt: làm sau).
- Báo cáo/chặn người chơi (đề xuất trong kế hoạch, chưa duyệt).
- Vị trí cuối, điểm minigame, bạn bè: người dùng đã chốt là **tạm thời không lưu**.
- Vật phẩm, thành tựu: chưa bàn.

## Câu hỏi mở về dữ liệu

1. **Quyền theo vai trò:** "người ngoài" bị giới hạn những gì, "sinh viên PTIT" được thêm những gì (ví dụ chat, minigame, khu vực, tùy biến avatar)?
2. **Email trường:** tên miền email nào được chấp nhận để xác minh sinh viên PTIT? Có nhiều tên miền (sinh viên, giảng viên) không?
3. **Khách và vai trò:** khách chưa đăng ký có được tính là "người ngoài" không, hay bị giới hạn nhiều hơn nữa?
4. **Xác minh email trường:** gửi mã/đường link xác minh tới email trường, hay đăng nhập Google bằng chính tài khoản email trường là đủ? Mã SV/khoa/lớp có được kiểm tra không, hay người chơi tự khai?
5. **Dữ liệu khách:** giữ bao lâu thì xóa nếu khách không đăng ký?
6. **Tên hiển thị:** độ dài tối đa? Có lọc từ cấm trong tên không?
7. **Xác nhận 16+:** chỉ cần tích ô xác nhận, hay phải nhập ngày sinh? Có cần lưu ngày sinh không?
8. **Lịch sử chat:** lưu bản gốc hay bản đã lọc từ cấm?
9. **Danh sách từ cấm:** trước khi có vai trò admin, ai sửa và sửa ở đâu (database hay file)? Có cần phân biệt từ cấm hoàn toàn và từ chỉ cảnh báo không?
10. **Quyền riêng tư:** có cần cho người chơi xóa tài khoản và dữ liệu không? Cần chính sách quyền riêng tư ở mức nào (vì có lưu mã SV, khoa, lớp)?
