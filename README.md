# NgheAnTravel — Web du lịch Nghệ An (Full-stack)

```
NgheAnTravel/
├── frontend/         React + TypeScript (Vite) — src/, public/fonts, dist/ (build)
├── backend/          server.js — REST API + SQLite + auth admin (phục vụ cả bản build)
│                     nghean.db — database (tự sinh, KHÔNG commit)
└── HUONG-DAN-CHAY.md ← Cách chạy chi tiết, đọc file này trước
```

## Chạy production (1 lệnh duy nhất sau khi build)

```powershell
cd frontend
npm.cmd install
npm.cmd run build        # sinh frontend/dist/

cd ..\backend
node server.js           # http://localhost:3000  (trang chủ + /admin + API cùng cổng)
```

## Chạy phát triển (hot-reload)

Terminal 1 — backend:

```powershell
cd backend
node server.js           # cổng 3000
```

Terminal 2 — frontend Vite:

```powershell
cd frontend
npm.cmd install          # lần đầu
npm.cmd run dev          # http://localhost:5173 (proxy /api -> 3000)
```

Admin: mở `http://localhost:3000/admin` (hoặc `:5173/admin` khi đang dev), đăng nhập
mặc định `admin` / `nghean123` (đổi bằng biến môi trường `ADMIN_PASS` trước khi chạy thật).

Yêu cầu: Node.js >= 22 (`node:sqlite` tích hợp sẵn cho backend). Frontend dùng
React 19 + TypeScript + Vite, các package nằm ở `frontend/package.json`.

Chi tiết lệnh, API và xử lý lỗi: xem **HUONG-DAN-CHAY.md**.
