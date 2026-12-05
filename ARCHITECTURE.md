# Kiến trúc

> Phần nào ghi **"dự kiến"** là kế hoạch, chưa có code và chưa được người dùng duyệt chính thức. Không tự ý đổi công nghệ hay cấu trúc thư mục (xem `AGENTS.md`).

## Công nghệ

| Phần | Công nghệ | Trạng thái |
|---|---|---|
| Client 3D | **Three.js** + **TypeScript** + **Vite** | Đã dùng (PR #1, đã merge) |
| Giao diện menu, chat | HTML/CSS overlay (thuần hoặc Preact) | Cửa sổ đăng nhập: HTML/CSS thuần, không Preact. Menu và chat vẫn dự kiến |
| Server realtime | **Colyseus** (Node.js, TypeScript) qua WebSocket | Dự kiến; người dùng chốt làm **gần cuối giai đoạn phát triển** |
| Tài khoản và cơ sở dữ liệu | **Supabase** (Postgres + Auth; đăng nhập Google, Azure/Microsoft, ẩn danh cho khách) | Dự kiến |
| Asset 3D | **Blender** (mô hình low-poly, nhân vật chibi) → glTF (.glb) | Dự kiến; thay cho MagicaVoxel / Blockbench (phong cách mới) |
| Dữ liệu bản đồ | Khung footprint OpenStreetMap, ghi thành hình chữ nhật trong `client/src/campus.ts` | Đã dùng cho khối thô khu cổng chính. Ảnh thực tế chưa dùng. © OpenStreetMap contributors, ODbL 1.0 |
| Hosting | Client trên Cloudflare Pages; game server ở Việt Nam hoặc Singapore | Dự kiến, chưa chọn nhà cung cấp |

### Lý do chọn (tóm tắt từ kế hoạch)

- **Three.js:** nhẹ, tải nhanh trên điện thoại, phù hợp nguyên tắc "mở link là chơi". Không dùng Unity/Godot xuất WebGL vì file nặng, khởi động chậm.
- **Colyseus (dự kiến):** framework theo phòng, có sẵn đồng bộ trạng thái, ghép phòng, tái kết nối, mở rộng nhiều máy qua Redis.
- **Supabase (dự kiến):** có sẵn đăng nhập ẩn danh (chơi khách), liên kết tài khoản, Postgres, nhà cung cấp Google và Azure (Microsoft/Outlook).
  - Lưu ý kỹ thuật: Supabase Auth đăng nhập mật khẩu theo email hoặc số điện thoại, không có sẵn đăng nhập theo **tên đăng nhập**. Cần một cách làm riêng (ví dụ ánh xạ tên đăng nhập sang một email nội bộ, hoặc hàm đăng nhập riêng trên server). Cách làm sẽ được đề xuất để người dùng duyệt khi tới bước này.
  - Gửi mã xác minh tới email `@stu.ptit.edu.vn` cần một dịch vụ gửi email (chưa chọn).

## Cấu trúc thư mục

### Hiện tại

```
/
├── package.json        npm workspaces (hiện chỉ có client)
├── README.md           Hướng dẫn cài đặt, chạy
├── AGENTS.md, PROJECT_OVERVIEW.md, ARCHITECTURE.md,
│   GAME_DESIGN.md, DATABASE.md, DEVELOPMENT_STATUS.md   Tài liệu dự án (PR #2)
├── .github/
│   └── pull_request_template.md   Checklist cho mỗi PR (PR #2)
└── client/             Game phía trình duyệt
    ├── index.html
    ├── vite.config.ts
    ├── tsconfig.json
    └── src/
        ├── main.ts     Khởi tạo renderer, cảnh, ánh sáng, camera, vòng lặp game
        ├── campus.ts   Khối thô khu cổng chính (cổng, Sân A2, A1, A2, hội trường, cầu kính) và va chạm
        ├── ground.ts   Mặt cỏ low-poly (một mesh); lối đi, sân và đường để phẳng
        ├── avatar.ts   Nhân vật chibi low-poly (RoundedBoxGeometry), hoạt ảnh đi/chạy/nhảy
        ├── input.ts    Bàn phím (WASD/mũi tên, Shift, Space) + joystick và nút nhảy cho cảm ứng
        ├── movement.ts Đi/chạy theo hướng camera, nhảy theo mặt sàn, bước bậc tới 0,3 m
        ├── nameTag.ts  Bảng tên trên đầu (sprite + canvas texture)
        └── login.ts    Cửa sổ đăng nhập; phiên khách trên localStorage
```

### Dự kiến (chưa có, cần duyệt từng phần)

```
server/   Game server Colyseus (dự kiến, làm gần cuối)
shared/   Kiểu dữ liệu, hằng số dùng chung client/server (dự kiến)
assets/   File nguồn Blender (.blend) và glTF (.glb) low-poly (dự kiến)
```

## Mạng (dự kiến)

> Làm gần cuối giai đoạn phát triển (người dùng đã chốt). Đến lúc đó game chạy một người chơi.

- Server thẩm quyền "nhẹ": client tự di chuyển, server kiểm tra hợp lệ (tốc độ, xuyên tường thô) rồi phát cho người khác. Kết quả minigame do server quyết định.
- Gửi vị trí khoảng 10–15 lần/giây, client nội suy cho mượt.
- Lọc theo vùng (AOI): mỗi người chỉ nhận cập nhật của người ở gần.
- Mỗi phòng khoảng 150 người, đầy thì mở phòng mới.

## Hiệu năng (mục tiêu)

- 30 FPS trên Android tầm trung, 60 FPS trên PC.
- Lần tải đầu dưới 10 MB.
- Pixel ratio tối đa 1,5 trên điện thoại; gộp mesh tĩnh, dùng `InstancedMesh` cho vật lặp lại.
