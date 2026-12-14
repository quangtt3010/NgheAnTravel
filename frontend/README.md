# NgheAnTravel — Frontend (React + TypeScript + Vite)

Giao diện gồm trang chủ tạp chí du lịch (`/`), bản đồ Leaflet ghim điểm đến,
form đặt tour/liên hệ và trang quản trị (`/admin`).

## Lệnh thường dùng

```powershell
npm.cmd install     # lần đầu (hoặc khi package.json thay đổi)
npm.cmd run dev     # phát triển: http://localhost:5173 (proxy /api -> backend 3000)
npm.cmd run build   # production: typecheck + build vào dist/ (backend server.js phục vụ)
npm.cmd run preview # xem bản build: http://localhost:5173
npm.cmd run typecheck
```

Trên Windows/PowerShell nếu `npm` bị Execution Policy chặn, dùng `npm.cmd`.

## Cấu trúc thư mục (sắp xếp theo tầng)

```
frontend/
├── index.html                  Entry Vite (khai báo #root + script src/main.tsx)
├── vite.config.ts              Dev server 5173 + proxy /api -> backend 3000
├── tsconfig*.json              TypeScript strict (app + node)
├── public/
│   ├── fonts.css               Khai báo font local
│   ├── fonts/                  Be Vietnam Pro + Noto Serif Display (.woff2)
│   └── favicon.svg
├── src/
│   ├── main.tsx                Entry React (mount #root, load styles)
│   ├── App.tsx                 Định tuyến tối giản: "/" trang chủ, "/admin" quản trị
│   ├── vite-env.d.ts           Kiểu Vite client
│   │
│   ├── types/                  Kiểu dữ liệu dùng chung
│   │   ├── domain.ts           Destination, Booking, ContactMessage, Food, ItineraryDay...
│   │   ├── api.ts              BookingPayload, AdminStats, ApiErrorBody, response types
│   │   └── index.ts            Barrel export
│   │
│   ├── api/                    Client gọi backend (typed, có ApiError)
│   │   ├── client.ts           fetchDestinations, createBooking, admin... +(token HMAC)
│   │   └── index.ts
│   │
│   ├── data/
│   │   └── fallback.ts         Dữ liệu dự phòng khi backend chưa chạy (khớp seed backend)
│   │
│   ├── hooks/
│   │   └── useBackendStatus.ts Trạng thái kết nối backend + dữ liệu dự phòng dùng chung
│   │
│   ├── utils/
│   │   └── format.ts           Định dạng tiền / phút lái xe / ngày giờ
│   │
│   ├── styles/
│   │   ├── home.css            Giao diện tạp chí (trang chủ + bản đồ Leaflet)
│   │   └── admin.css           Giao diện trang quản trị
│   │
│   ├── components/             Component dùng chung (không phụ thuộc trang cụ thể)
│   │   ├── layout/ChapterHead.tsx     Đầu mục chương 01-08
│   │   ├── map/TripMap.tsx            Bản đồ Leaflet + ghim điểm đến
│   │   └── forms/                     BookingForm, ContactForm
│   │
│   └── features/               Tính năng theo màn hình
│       ├── home/
│       │   ├── HomePage.tsx           Trang chủ (bìa, 6 điểm đến, lịch trình, ẩm thực, bản đồ, form, FAQ)
│       │   ├── content.ts             Nội dung tĩnh: NAV_LINKS, CHECKLIST
│       │   ├── types.ts               Kiểu riêng của trang chủ
│       │   └── components/DestinationCard.tsx
│       └── admin/
│           └── pages/AdminPage.tsx    Quản trị: đăng nhập, thống kê, đơn đặt tour, tin nhắn
│
└── dist/                       Bản build production (gitignore — không commit)
```

Quy ước: `types/` chỉ chứa kiểu; `api/` chỉ chứa gọi mạng; `data/` chứa dữ liệu tĩnh/dự phòng;
`hooks/` chứa logic dùng chung; `components/` là UI dùng chung theo loại; `features/` gom
màn hình theo tính năng; `styles/` tách CSS theo màn hình; `utils/` là hàm thuần không side-effect.

Backend phải chạy ở cổng 3000 (`node ..\backend\server.js`) thì trang mới có dữ liệu thật
(không có backend, trang chủ vẫn đọc được bằng dữ liệu dự phòng và hiện banner cảnh báo).
Xem `../HUONG-DAN-CHAY.md` để biết quy trình đầy đủ.
