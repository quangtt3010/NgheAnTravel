# Backend — NgheAnTravel

Một file duy nhất: `server.js` (Node.js thuần, không cần cài thư viện ngoài; SQLite qua `node:sqlite`, cần Node >= 22).

## Chạy

```powershell
cd backend
node server.js
# ✅ http://localhost:3000 — API tại /api/destinations
```

Tuỳ chọn: `$env:PORT=3001`, `$env:ADMIN_PASS="..."`, `$env:ADMIN_USER="..."`, `$env:ADMIN_SECRET="..."`.

## API

Công khai: `/api/health`, `/api/destinations`, `/api/destinations/:id`, `/api/regions`, `/api/foods`, `/api/itineraries`, `POST /api/bookings`, `POST /api/messages`.

Admin (cần `Authorization: Bearer <token>` từ `POST /api/admin/login`): `/api/admin/stats`, `/api/admin/bookings` (GET/PATCH/DELETE), `/api/admin/messages` (GET/DELETE).

Mặc định demo: `admin` / `nghean123` — đổi mật khẩu trước khi chạy thật.
Chi tiết đầy đủ: xem `..\HUONG-DAN-CHAY.md`.
