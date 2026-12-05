# Quy tắc cho AI agent

Mọi AI agent (dù dùng model nào) làm việc trong repo này **bắt buộc** tuân theo các quy tắc dưới đây.

## 1. Đọc tài liệu trước khi đụng vào code

Trước khi sửa bất cứ thứ gì, đọc hết:

1. `AGENTS.md` (file này)
2. `PROJECT_OVERVIEW.md`: mục tiêu và phạm vi dự án
3. `ARCHITECTURE.md`: công nghệ và cấu trúc thư mục
4. `GAME_DESIGN.md`: cơ chế đã chốt và câu hỏi còn mở
5. `DATABASE.md`: mô hình dữ liệu (bản nháp)
6. `DEVELOPMENT_STATUS.md`: việc đã xong, đang làm, sắp làm
7. `README.md`: cách cài đặt và chạy

## 2. Không tự ý thay đổi kiến trúc

Người dùng thường xuyên đổi model AI, nên dự án phải giữ ổn định giữa các phiên làm việc.

- **Không** tự ý đổi kiến trúc, công nghệ (stack) hay cấu trúc thư mục.
- **Không** viết lại dự án hay viết lại phần đang chạy được.
- Muốn đề xuất thay đổi thì trình bày lý do và phương án cho người dùng, chờ họ đồng ý rồi mới làm.

## 3. Hỏi và chờ người dùng đồng ý trước khi làm

Phải có sự đồng ý **rõ ràng** của người dùng trước khi:

- bắt đầu mỗi bước;
- thêm mỗi tính năng mới;
- thêm, gỡ hoặc nâng cấp mỗi thư viện (dependency).

Không tự suy diễn rằng người dùng đã đồng ý.

## 4. Làm từng bước nhỏ

- Mỗi PR chỉ chứa **một tính năng nhỏ** (hoặc một thay đổi nhỏ).
- Không gộp nhiều việc không liên quan vào một PR.
- Không làm việc ngoài phạm vi đã được duyệt.

## 5. Hỏi kỹ thay vì đoán

- Gặp dữ liệu hoặc yêu cầu chưa rõ (bố cục campus, quy tắc minigame, dữ liệu cần lưu…) thì đặt câu hỏi chi tiết cho người dùng, **không tự giả định**.
- Không trình bày một điều chưa chốt như thể đã chốt. Trong tài liệu, ghi rõ "dự kiến", "nháp" hoặc "chưa chốt".

## 6. Cập nhật tài liệu cùng PR

- Mỗi thay đổi phải cập nhật `DEVELOPMENT_STATUS.md` **trong cùng PR**.
- Nếu thay đổi ảnh hưởng tới tài liệu khác (`ARCHITECTURE.md`, `GAME_DESIGN.md`, `DATABASE.md`, `README.md`…) thì cập nhật luôn trong PR đó.

## 7. Ngôn ngữ

- Giao tiếp với người dùng bằng **tiếng Việt**.
- Tài liệu dự án viết bằng tiếng Việt.
