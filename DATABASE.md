# Cơ sở dữ liệu

> **NHÁP, CHƯA CHỐT.** Chưa có code, chưa có database. Mọi bảng và trường dưới đây là phác thảo để trao đổi; sẽ thay đổi theo câu trả lời của người dùng ở cuối file.

## Công nghệ dự kiến

- **Supabase**: Postgres + Auth (dự kiến, chưa duyệt chính thức).
- Chỉ game server được ghi tiến trình (chống gian lận); client không ghi trực tiếp.
- Game server xác thực JWT khi người chơi vào phòng.

## Chơi khách và tài khoản (dự kiến)

- **Khách:** nhập tên + xác nhận đủ 16 tuổi → nhận token khách ẩn danh, lưu trong trình duyệt.
- **Tài khoản:** nâng cấp từ khách (hình thức đăng nhập chưa chốt), dữ liệu khách được chuyển sang, không mất gì.
- Chưa chốt: dữ liệu của khách có được lưu lâu dài không, hay mất khi xóa trình duyệt.

## Bảng dự kiến (nháp)

### `players`: người chơi

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid | Khóa chính, trùng với id của Supabase Auth |
| `display_name` | text | Tên hiển thị; giới hạn độ dài và ký tự: chưa chốt |
| `is_guest` | boolean | `true` nếu là khách |
| `age_confirmed_16` | boolean | Đã xác nhận đủ 16 tuổi |
| `created_at` | timestamptz | |
| `last_seen_at` | timestamptz | |
| `is_banned` | boolean | Bị khóa (dự kiến) |

### `player_appearance`: ngoại hình avatar (phụ thuộc câu hỏi tùy biến)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `player_id` | uuid | Khóa ngoại → `players.id` |
| `data` | jsonb | Màu/kiểu đầu, tóc, áo, quần…; cấu trúc chưa chốt |

### `banned_words`: danh sách từ cấm

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint | |
| `word` | text | Từ hoặc cụm từ |
| `created_at` | timestamptz | |
| `created_by` | uuid | Quản trị viên thêm (dự kiến) |

Đã chốt: từ cấm thay bằng `*`, danh sách cấu hình được. Cách lưu (bảng trong database như trên, hay file cấu hình) còn là dự kiến.

### `minigame_scores`: điểm minigame (chỉ khi có tính điểm)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint | |
| `player_id` | uuid | |
| `minigame` | text | Mã minigame |
| `score` | integer | |
| `played_at` | timestamptz | |

### `reports`: báo cáo người chơi (dự kiến)

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | bigint | |
| `reporter_id` | uuid | |
| `reported_id` | uuid | |
| `reason` | text | |
| `created_at` | timestamptz | |

### Có thể cần sau (chưa phác thảo)

- `friends` (bạn bè), `inventory` (vật phẩm), `achievements` (thành tựu), `blocks` (chặn người chơi), `chat_logs` (lưu lịch sử chat).

## Câu hỏi mở về dữ liệu

1. **Dữ liệu tài khoản cần lưu:** ngoại hình, vật phẩm, điểm minigame, thành tựu, bạn bè, gì nữa?
2. **Hình thức đăng nhập:** Google, email, Facebook, Zalo? Có giới hạn email sinh viên PTIT không?
3. **Dữ liệu khách:** lưu lâu dài trên server hay chỉ trong trình duyệt? Bao lâu thì xóa khách không hoạt động?
4. **Tên hiển thị:** có cho trùng tên không? Độ dài tối đa? Có lọc từ cấm trong tên không?
5. **Xác nhận 16+:** chỉ cần tích ô xác nhận, hay phải nhập ngày sinh? Có cần lưu ngày sinh không?
6. **Lịch sử chat:** có lưu lại không (để xử lý báo cáo)? Nếu có thì lưu bao lâu?
7. **Danh sách từ cấm:** ai được sửa? Có cần trang quản trị không, hay sửa trực tiếp trong database/file là đủ? Có cần phân biệt từ cấm hoàn toàn và từ chỉ cảnh báo không?
8. **Điểm minigame:** có bảng xếp hạng không? Theo ngày/tuần/mọi thời gian?
9. **Quyền riêng tư:** có cần cho người chơi xóa tài khoản và dữ liệu không? Cần chính sách quyền riêng tư ở mức nào?
