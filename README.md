# NgheAnTravel — Web du lịch Nghệ An (Full-stack, tách frontend/backend)

```
NgheAnTravel/
├── frontend/         Giao diện tĩnh (index.html, assets/, admin/)
├── backend/          server.js — 1 file duy nhất: REST API + SQLite + auth admin
│                     nghean.db — database (tự sinh)
└── HUONG-DAN-CHAY.md ← Cách chạy chi tiết, đọc file này trước
```

## Chạy nhanh

1. Backend (PowerShell):

```powershell
cd backend
node server.js
# → http://localhost:3000
```

2. Frontend: mở `frontend\index.html` bằng trình duyệt (tự gọi API sang cổng 3000).
   Muốn chạy máy chủ tĩnh riêng ở cổng 5173 thì xem `HUONG-DAN-CHAY.md`.

3. Admin: mở `frontend\admin\index.html`, đăng nhập mặc định `admin` / `nghean123`
   (đổi mật khẩu thật bằng biến môi trường `ADMIN_PASS` trước khi chạy thật).

Yêu cầu: Node.js >= 22 (`node:sqlite` tích hợp sẵn — không cần `npm install`).
Chi tiết lệnh, API và xử lý lỗi: xem **HUONG-DAN-CHAY.md**.
