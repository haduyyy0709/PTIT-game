# PTIT Campus Game

Game campus 3D low-poly phong cách chibi, nhiều người chơi, chơi trực tiếp trên trình duyệt (điện thoại và máy tính).

Hiện tại: khối thô khu cổng chính (cổng, Sân A2, tòa A1, tòa A2, Hội trường A2, cầu kính) và **một nhân vật chibi low-poly đi, chạy, nhảy được** trong khu đó (bàn phím hoặc joystick cảm ứng), có bảng tên trên đầu, camera góc thứ ba đi theo sau. Chưa có nhiều người chơi, đăng nhập, server hay chat.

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

## Điều khiển

| | Máy tính | Điện thoại |
|---|---|---|
| Đi lại | `W` `A` `S` `D` hoặc phím mũi tên | Joystick ảo ở góc dưới bên trái |
| Chạy | Giữ `Shift` khi đi | Đẩy joystick sát mép |
| Nhảy | `Space` | Nút "Nhảy" ở góc dưới bên phải |
| Xoay camera | Kéo chuột | Kéo một ngón (ngoài joystick) |
| Phóng to/thu nhỏ | Lăn chuột | Chụm/mở hai ngón |

## Lệnh khác

| Lệnh | Tác dụng |
|---|---|
| `npm run build` | Kiểm tra TypeScript và đóng gói bản chạy thật vào `client/dist` |
| `npm run preview` | Chạy thử bản đã đóng gói |

## Cấu trúc thư mục

```
client/            Giao diện game (Three.js + TypeScript + Vite)
  index.html
  src/main.ts      Khởi tạo cảnh, ánh sáng, camera, vòng lặp game
  src/campus.ts    Khối thô khu cổng chính và va chạm
  src/ground.ts    Mặt cỏ low-poly; lối đi và sân để phẳng
  src/avatar.ts    Nhân vật chibi low-poly và hoạt ảnh
  src/input.ts     Bàn phím, joystick và nút nhảy cảm ứng
  src/movement.ts  Đi, chạy, nhảy theo mặt sàn, bước bậc tới 0,3 m
  src/nameTag.ts   Bảng tên trên đầu nhân vật
```
