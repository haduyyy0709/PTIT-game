# PTIT Campus Game

Game campus voxel nhiều người chơi, chơi trực tiếp trên trình duyệt (điện thoại và máy tính).

Hiện tại mới là **khung dự án cơ bản**: một mặt đất khối vuông (voxel) phẳng, có ánh sáng và camera xoay quanh. Chưa có nhân vật, điều khiển, server hay chat.

Tài liệu dự án: `PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `GAME_DESIGN.md`, `DATABASE.md`, `DEVELOPMENT_STATUS.md`. AI agent phải đọc `AGENTS.md` trước khi làm việc.

## Yêu cầu

- Node.js 20 trở lên (kèm npm)

## Cài đặt và chạy

```bash
npm install
npm run dev
```

Mở trình duyệt tại <http://localhost:5173>.

Muốn thử trên điện thoại: điện thoại và máy tính dùng chung một mạng Wi-Fi, mở địa chỉ `Network` mà lệnh `npm run dev` in ra (ví dụ `http://192.168.1.10:5173`).

## Điều khiển camera

- Máy tính: kéo chuột để xoay, lăn chuột để phóng to/thu nhỏ.
- Điện thoại: kéo một ngón để xoay, chụm/mở hai ngón để phóng to/thu nhỏ.

## Lệnh khác

| Lệnh | Tác dụng |
|---|---|
| `npm run build` | Kiểm tra TypeScript và đóng gói bản chạy thật vào `client/dist` |
| `npm run preview` | Chạy thử bản đã đóng gói |

## Cấu trúc thư mục

```
client/            Giao diện game (Three.js + TypeScript + Vite)
  index.html
  src/main.ts      Khởi tạo cảnh, ánh sáng, camera
  src/ground.ts    Mặt đất voxel
```
