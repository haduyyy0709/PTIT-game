# Quy tắc cho AI agent

Mọi AI agent (dù dùng model nào) làm việc trong repo này **bắt buộc** tuân theo các quy tắc dưới đây.

> **QUY TẮC QUAN TRỌNG NHẤT: luôn cập nhật tài liệu.** Sáu tài liệu (`PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `GAME_DESIGN.md`, `DATABASE.md`, `DEVELOPMENT_STATUS.md`, `AGENTS.md`) phải được cập nhật **liên tục trong lúc làm việc**. PR nào thiếu phần cập nhật tài liệu cần thiết thì **chưa hoàn thành**. Chi tiết ở mục 6.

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

## 6. Luôn cập nhật tài liệu (bắt buộc)

- **Mọi PR** thay đổi code, quyết định, dữ liệu hoặc phạm vi phải cập nhật các tài liệu bị ảnh hưởng **trong cùng PR đó**; tối thiểu là `DEVELOPMENT_STATUS.md`.
  - Đổi công nghệ, thư mục, cách chạy → `ARCHITECTURE.md`, `README.md`.
  - Đổi gameplay, quyền, tính năng → `GAME_DESIGN.md` (và `PROJECT_OVERVIEW.md` nếu đổi mục tiêu/phạm vi).
  - Đổi dữ liệu cần lưu, bảng, trường → `DATABASE.md`.
  - Đổi quy tắc làm việc → `AGENTS.md`.
- **Mỗi quyết định hoặc câu trả lời mới của người dùng** phải được ghi vào tài liệu **ngay**, không để dồn lại. Câu hỏi đã được trả lời thì chuyển khỏi danh sách "Câu hỏi mở".
- Ghi đúng mức độ chắc chắn: "đã chốt", "mô tả ban đầu, có thể chỉnh sửa", "dự kiến", "nháp" hoặc "chưa chốt".
- **PR thiếu phần cập nhật tài liệu cần thiết thì chưa hoàn thành**, không được báo là xong.
- Dùng checklist trong `.github/pull_request_template.md` cho mỗi PR.

## 7. Ngôn ngữ

- Giao tiếp với người dùng bằng **tiếng Việt**.
- Tài liệu dự án viết bằng tiếng Việt.
