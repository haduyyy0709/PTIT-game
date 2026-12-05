# Cơ sở dữ liệu

> Chưa có code, chưa có database. Phần **Đã chốt** là quyết định của người dùng. Các bảng và trường cụ thể vẫn là **NHÁP, CHƯA CHỐT**: tên bảng, kiểu dữ liệu và cách tổ chức có thể đổi khi bắt đầu làm.

## Đã chốt (2026-12-05)

- **Tài khoản đăng ký lưu:**
  - tên hiển thị;
  - ngoại hình avatar;
  - thông tin sinh viên: mã sinh viên, khoa, lớp (chỉ với vai trò "sinh viên PTIT", xem dưới).
- **Tạm thời KHÔNG lưu:** vị trí cuối cùng trong game, điểm minigame, danh sách bạn bè.
- **Đăng nhập** (*mô tả ban đầu, có thể chỉnh sửa*): tên đăng nhập + mật khẩu, Google, Outlook (Microsoft). Thay đổi so với trước: thêm Outlook; "email + mật khẩu" thành "tên đăng nhập + mật khẩu" (có còn cần email cá nhân không: chưa chốt). Luồng chi tiết trong `GAME_DESIGN.md`.
- **Khách:** dữ liệu tạm thời; khi đăng ký tài khoản thì dữ liệu khách được chuyển sang tài khoản.
- **Ba cấp quyền: khách < người ngoài < sinh viên PTIT** (*mô tả ban đầu, có thể chỉnh sửa*; bảng quyền trong `GAME_DESIGN.md`):
  - **Khách:** chưa đăng ký, ít quyền hơn người ngoài; chat có thời gian chờ khoảng 45 giây (cấu hình được).
  - **Người ngoài:** có tài khoản, không có mã SV/khoa/lớp. Không vào được một số khu; chat có thời gian chờ khoảng 30 giây (cấu hình được).
  - **Sinh viên PTIT:** email trường **`@stu.ptit.edu.vn`**. Đăng ký không hỏi tư cách sinh viên; mọi tài khoản mới là người ngoài. Sau đó bấm **"Xác minh sinh viên"** trong hồ sơ (bất cứ lúc nào), xác minh email trường bằng **mã gửi về hộp thư**, rồi nhập mã SV, khoa, lớp. Ngoại lệ: đăng nhập Outlook bằng tài khoản `@stu.ptit.edu.vn` là sinh viên ngay. Được vào khu riêng, có trang phục đặc biệt; quyền khác bổ sung sau.
- **Tên hiển thị:** không cần duy nhất (được trùng tên).
- **Lịch sử chat:** lưu **1 ngày**. Nếu tải quá nặng có thể giảm xuống **2 giờ**, nên thời gian lưu phải **cấu hình được** (không viết cứng trong code).
- **Từ cấm:** thay bằng `*`, danh sách cấu hình được.
- **Vai trò quản trị viên/điều hành viên (admin/mod):** để sau, chưa đưa vào schema.

## Công nghệ dự kiến

- **Supabase**: Postgres + Auth (dự kiến, chưa duyệt chính thức), với nhà cung cấp đăng nhập Google và Azure (Microsoft), cùng đăng nhập ẩn danh cho khách. Đăng nhập bằng tên đăng nhập cần cách làm riêng (xem `ARCHITECTURE.md`).
- Chỉ game server được ghi dữ liệu game (chống gian lận); client không ghi trực tiếp.
- Game server xác thực JWT khi người chơi vào phòng.

## Khách và tài khoản

- **Khách:** bấm "Chơi với tư cách khách" → nhận phiên ẩn danh tạm thời, lưu trong trình duyệt. Vị trí bước xác nhận 16+: chưa chốt.
- **Đăng ký** (đã chốt: dữ liệu khách chuyển sang tài khoản): liên kết tên đăng nhập, Google hoặc Microsoft vào chính phiên khách đó, nên dữ liệu khách (tên, ngoại hình) không mất.

## Bảng dự kiến (nháp)

### `players`: người chơi

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid | Khóa chính, trùng với id của Supabase Auth |
| `username` | text | Tên đăng nhập; **unique** (nháp); chỉ có khi đăng ký bằng tên đăng nhập + mật khẩu; quy tắc: chưa chốt |
| `display_name` | text | Tên hiển thị; **không unique**; có tách riêng với `username` không: chưa chốt |
| `role` | text | `guest` (khách), `outsider` (người ngoài) hoặc `ptit_student` (sinh viên PTIT); tài khoản mới là `outsider` (trừ Outlook `@stu.ptit.edu.vn`) |
| `age_confirmed_16` | boolean | Đã xác nhận đủ 16 tuổi; cách xác nhận: chưa chốt |
| `school_email` | text | Email `@stu.ptit.edu.vn` đã xác minh; chỉ có ở `ptit_student`; có unique (một email chỉ một tài khoản) không: chưa chốt |
| `school_email_verified_at` | timestamptz | Thời điểm xác minh email trường |
| `student_id` | text | Mã sinh viên; chỉ có ở `ptit_student` |
| `faculty` | text | Khoa; chỉ có ở `ptit_student` |
| `class_name` | text | Lớp; chỉ có ở `ptit_student` |
| `created_at` | timestamptz | |
| `last_seen_at` | timestamptz | Dùng để dọn dữ liệu khách hết hạn |

### `auth_identities`: cách đăng nhập của người chơi (nháp)

Một người chơi có thể có nhiều cách đăng nhập. Nếu dùng Supabase Auth thì phần lớn thông tin này do Supabase lưu sẵn.

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `player_id` | uuid | Khóa ngoại → `players.id` |
| `provider` | text | `username`, `google` hoặc `microsoft` |
| `provider_email` | text | Email của tài khoản Google/Microsoft (nếu có) |
| `created_at` | timestamptz | |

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

### `school_email_verifications`: mã xác minh email trường

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `player_id` | uuid | Người đang xác minh |
| `email` | text | Phải kết thúc bằng `@stu.ptit.edu.vn` |
| `code_hash` | text | Lưu bản băm của mã, không lưu mã gốc |
| `expires_at` | timestamptz | Thời hạn mã: chưa chốt |
| `attempts` | integer | Giới hạn số lần nhập sai: chưa chốt |

### Để sau (chưa đưa vào schema)

- Vai trò admin/mod và quyền sửa danh sách từ cấm (đã chốt: làm sau).
- Báo cáo/chặn người chơi (đề xuất trong kế hoạch, chưa duyệt).
- Vị trí cuối, điểm minigame, bạn bè: người dùng đã chốt là **tạm thời không lưu**.
- Vật phẩm, thành tựu: chưa bàn.
- **Ví (dự định tương lai, chỉ là ghi chú nháp):** tiền ảo, nạp được bằng tiền thật nhưng không rút ra được; nhận một lần khi đăng ký (người ngoài 10k, sinh viên PTIT 20k); sau này có thể có thưởng đăng nhập hằng ngày; dùng mua đồng phục, trang phục, đồ ăn… (xem `GAME_DESIGN.md`, mục "Dự định tương lai"). **Chưa thiết kế bảng.** Khi làm, có thể cần số dư theo người chơi, lịch sử giao dịch (cộng/trừ, lý do), lịch sử nạp tiền và vật phẩm đã mua; phụ thuộc phương thức thanh toán và tỷ giá (chưa chốt).

## Câu hỏi mở về dữ liệu

1. **Mã SV, khoa, lớp:** người chơi tự khai, hay có kiểm tra (ví dụ đối chiếu với danh sách của trường)?
2. **Hạn chế của khách:** ngoài những gì người ngoài không làm được, khách còn bị hạn chế thêm gì? (Bảng quyền trong `GAME_DESIGN.md`.)
3. **Khu bị hạn chế:** khu nào người ngoài không vào được, khu nào là khu riêng của sinh viên?
4. **Mã xác minh email:** mã có hiệu lực bao lâu, được nhập sai mấy lần?
5. **Dữ liệu khách:** giữ bao lâu thì xóa nếu khách không đăng ký?
6. **Tên hiển thị:** độ dài tối đa? Có lọc từ cấm trong tên không?
7. **Xác nhận 16+:** chỉ cần tích ô xác nhận, hay phải nhập ngày sinh? Có cần lưu ngày sinh không?
8. **Lịch sử chat:** lưu bản gốc hay bản đã lọc từ cấm?
9. **Danh sách từ cấm:** trước khi có vai trò admin, ai sửa và sửa ở đâu (database hay file)? Có cần phân biệt từ cấm hoàn toàn và từ chỉ cảnh báo không?
10. **Đăng nhập / đăng ký** (danh sách đầy đủ trong `GAME_DESIGN.md`, câu hỏi mở 13):
    - Người ngoài chỉ có tên đăng nhập có cần email khôi phục cho "Quên mật khẩu" không? Có còn bắt buộc email cá nhân không?
    - Quy tắc tên đăng nhập, mật khẩu?
    - Một email sinh viên chỉ liên kết được một tài khoản?
    - Sinh viên Outlook `@stu.ptit.edu.vn` nhập mã SV, khoa, lớp ở đâu?
    - Tên hiển thị có tách riêng với tên đăng nhập không?
11. **Quyền riêng tư:** có cần cho người chơi xóa tài khoản và dữ liệu không? Cần chính sách quyền riêng tư ở mức nào (vì có lưu mã SV, khoa, lớp)?
