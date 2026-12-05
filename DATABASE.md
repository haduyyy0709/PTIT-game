# Cơ sở dữ liệu

> Chưa có code, chưa có database. Phần **Đã chốt** là quyết định của người dùng. Các bảng và trường cụ thể vẫn là **NHÁP, CHƯA CHỐT**: tên bảng, kiểu dữ liệu và cách tổ chức có thể đổi khi bắt đầu làm.

## Đã chốt (2026-12-05)

- **Tài khoản đăng ký lưu:**
  - tên hiển thị;
  - ngoại hình avatar;
  - thông tin sinh viên: mã sinh viên, khoa, lớp.
- **Tạm thời KHÔNG lưu:** vị trí cuối cùng trong game, điểm minigame, danh sách bạn bè.
- **Đăng nhập:** Google, và email + mật khẩu.
- **Khách:** dữ liệu tạm thời; khi đăng ký tài khoản thì dữ liệu khách được chuyển sang tài khoản.
- **Lịch sử chat:** chỉ lưu ngắn hạn. Số ngày lưu **chưa chốt**.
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
| `display_name` | text | Tên hiển thị; quy tắc độ dài/ký tự: chưa chốt |
| `is_guest` | boolean | `true` khi chưa đăng ký |
| `age_confirmed_16` | boolean | Đã xác nhận đủ 16 tuổi; cách xác nhận: chưa chốt |
| `student_id` | text | Mã sinh viên; bắt buộc hay tùy chọn: chưa chốt |
| `faculty` | text | Khoa |
| `class_name` | text | Lớp |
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
| `created_at` | timestamptz | Tin cũ hơn số ngày lưu (chưa chốt) sẽ bị xóa tự động |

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

1. **Thông tin sinh viên:** mã SV, khoa, lớp là bắt buộc hay tùy chọn khi đăng ký? Có cần xác minh (ví dụ qua email sinh viên) không? Người không phải sinh viên PTIT có được đăng ký không?
2. **Email sinh viên PTIT:** có giới hạn đăng ký chỉ bằng email PTIT không?
3. **Dữ liệu khách:** giữ bao lâu thì xóa nếu khách không đăng ký?
4. **Tên hiển thị:** có cho trùng tên không? Độ dài tối đa? Có lọc từ cấm trong tên không?
5. **Xác nhận 16+:** chỉ cần tích ô xác nhận, hay phải nhập ngày sinh? Có cần lưu ngày sinh không?
6. **Lịch sử chat:** lưu bao nhiêu ngày? Lưu bản gốc hay bản đã lọc?
7. **Danh sách từ cấm:** trước khi có vai trò admin, ai sửa và sửa ở đâu (database hay file)? Có cần phân biệt từ cấm hoàn toàn và từ chỉ cảnh báo không?
8. **Quyền riêng tư:** có cần cho người chơi xóa tài khoản và dữ liệu không? Cần chính sách quyền riêng tư ở mức nào (vì có lưu mã SV, khoa, lớp)?
