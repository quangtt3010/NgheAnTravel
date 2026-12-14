# NgheAnTravel — Cách chạy Frontend & Backend

Web du lịch Nghệ An, tách frontend/backend. Backend là 1 file Node.js, frontend là HTML tĩnh gọi API.

```
NgheAnTravel/
├── frontend/
│   ├── index.html          ← Trang chính (mở file này)
│   ├── assets/
│   │   ├── fonts.css       ← Khai báo font local
│   │   ├── fonts/          ← Be Vietnam Pro + Noto Serif Display (.woff2, subset tiếng Việt)
│   │   ├── style-v6.css    ← CSS hiện hành
│   │   ├── app.js          ← Danh sách điểm đến + form đặt tour/liên hệ
│   │   └── map.js          ← Bản đồ ghim địa điểm (Leaflet)
│   └── admin/
│       ├── index.html      ← Trang quản trị
│       └── app.js
├── backend/
│   ├── server.js           ← Backend duy nhất: API + SQLite + đăng nhập admin
│   ├── test.js             ← Test tự động: node backend/test.js
│   ├── SECURITY.md         ← Checklist đưa lên internet
│   ├── package.json
│   └── nghean.db           ← Database (tự sinh lần đầu)
└── HUONG-DAN-CHAY.md       ← File này
```

Yêu cầu: **Node.js >= 22**. Không cần `npm install` (chỉ dùng thư viện tích hợp sẵn của Node).

---

## 1) Chạy BACKEND trước (bắt buộc)

```powershell
cd NgheAnTravel\backend
node server.js
```

Thấy dòng này là thành công:

```
✅ NgheAnTravel BACKEND chạy tại http://localhost:3000
```

Kiểm tra nhanh: mở http://localhost:3000/api/health — thấy `{"ok":true,...}` là backend sống.

Tuỳ chọn — đổi cổng/mật khẩu admin thật:

```powershell
$env:PORT = 3001
$env:ADMIN_PASS = "mat-khau-that-cua-ban"
$env:ADMIN_SECRET = "chuoi-bi-mat-khac"
node server.js
```

> Mặc định demo: admin / `nghean123`. Đã có chặn đăng nhập sai 5 lần/10 phút (429). Khi chạy `NODE_ENV=production` mà chưa đặt `ADMIN_PASS`, backend sẽ từ chối đăng nhập bằng mật khẩu mặc định.

---

## 2) Chạy FRONTEND

**Cách chuẩn — mở thẳng file:**

```
NgheAnTravel\frontend\index.html
```

Mở bằng trình duyệt là xem được. Trang tự gọi API sang `http://localhost:3000` (cấu hình `API_BASE` trong `frontend/assets/app.js` và `frontend/assets/map.js`).

**Cách B — máy chủ tĩnh riêng (giống môi trường thật):** mở thêm một cửa sổ PowerShell khác (đừng tắt cửa sổ backend), vào `frontend\` rồi dùng VS Code Live Server, `npx serve`, hoặc lệnh một dòng ở mục dưới:

```powershell
cd NgheAnTravel\frontend
node -e "const s=require('http').createServer((q,r)=>{const fs=require('fs');let f=q.url.split('?')[0];if(f=='/')f='/index.html';fs.readFile('.'+f,(e,d)=>{if(e){r.writeHead(404);r.end('404')}else{r.writeHead(200,{'Content-Type':f.endsWith('.css')?'text/css':f.endsWith('.js')?'application/javascript':'text/html'});r.end(d)}})});s.listen(5173,()=>console.log('Frontend: http://localhost:5173'))"
```

Rồi mở http://localhost:5173

---

## 3) Trang quản trị

```
frontend\admin\index.html     (hoặc http://localhost:5173/admin/ theo Cách B)
```

Đăng nhập mặc định: `admin` / `nghean123` (đổi bằng `ADMIN_PASS`). Vào được thì xem/xoá đơn đặt tour, đổi trạng thái, xem tin nhắn liên hệ.

---

## 4) Bản đồ

- Chỉ **ghim địa điểm** (6 điểm + mốc TP. Vinh), **không chỉ đường**.
- Lớp nền chuyển được ở góc trái trên bản đồ: **Đơn giản (OSM)**, **Vệ tinh**, **Địa hình**.
- Ghim lấy từ API `/api/destinations` (trường `lat`/`lng`) — sửa toạ độ ở `backend/server.js` là ghim tự chạy theo.
- Cần mạng để tải nền bản đồ/CDN Leaflet; mất mạng thì phần chữ và form vẫn dùng được.

## 5) Nội dung & nguồn tin

- Quãng đường/thời gian trong trang đo bằng **OSRM/OpenStreetMap** (12/2026), ghi nguồn ở từng điểm và mục “Nguồn & giới hạn kiểm chứng”.
- Điểm số /5 là **điểm biên tập**, chưa phải đánh giá khách. Giá tour mẫu là **ước lượng tối thiểu, độ tin cậy thấp** — đơn vị tổ chức xác nhận lại trước khi đặt.
- Ảnh bìa là ảnh minh hoạ Unsplash, chưa phải ảnh thật tại Nghệ An.

---

## 6) Kiểm tra tự động

```powershell
cd NgheAnTravel
node backend/test.js
```

Bộ test tự bật backend ở cổng riêng, kiểm tra health, danh sách/lọc/chi tiết điểm đến, đặt tour hợp lệ/sai, đăng nhập admin đúng/sai và khoá đăng nhập — in `17 đạt, 0 lỗi` khi đạt hết.

---

## 7) Thứ tự chạy tóm tắt

| Bước | Việc | Lệnh |
|---|---|---|
| 1 | Mở backend | `cd backend` → `node server.js` |
| 2 | Mở frontend | Mở `frontend\index.html` |
| 3 | (Tuỳ chọn) Admin | `frontend\admin\index.html` |

Backend phải đang chạy thì điểm đến, bản đồ và form mới hoạt động. Thấy banner đỏ “Chưa kết nối được máy chủ” ở đầu trang là backend chưa bật.

---

## 8) Xử lý lỗi thường gặp

- **Chữ tiếng Việt bị tách dấu / vẫn thấy bản cũ:** đóng tab cũ, mở lại `frontend\index.html` mới nhất — HTML đã có thẻ chống cache `no-store` và CSS là `style-v6.css`. Vẫn lỗi thì nhấn Ctrl+F5.
- **`node` không được nhận diện:** chưa cài Node.js ≥22, hoặc cần mở lại PowerShell sau khi cài.
- **`EADDRINUSE :::3000`:** cổng 3000 đã có tiến trình chạy. Tắt tiến trình cũ hoặc đổi cổng: `$env:PORT=3001` rồi sửa `API_BASE` trong `frontend/assets/app.js` và `frontend/assets/map.js`.
- **Trang trắng / không có điểm đến:** backend chưa chạy — kiểm tra `http://localhost:3000/api/health`.
- **Bản đồ trống:** cần mạng (tải tile + Leaflet CDN). Ghim vẫn hiện khi backend chạy.
- **Đăng nhập admin sai:** đúng mặc định là `admin` / `nghean123`, trừ khi đã đổi bằng `ADMIN_PASS`. Sai 5 lần/10 phút sẽ bị khoá tạm (429).
- **Mất dữ liệu khi restart:** không — đơn/tin nhắn nằm trong `backend/nghean.db` trên đĩa.

---

## 9) API một dòng

```
GET    /api/health
GET    /api/destinations?q=&region=
GET    /api/destinations/:id
GET    /api/regions · /api/foods · /api/itineraries
POST   /api/bookings        (đặt tour — xem lại ở frontend trước khi gửi thật)
POST   /api/messages        (liên hệ)
POST   /api/admin/login     (lấy token admin, sống 8 giờ)
GET    /api/admin/stats · /api/admin/bookings · /api/admin/messages   (cần token)
PATCH  /api/admin/bookings/:id     (pending/confirmed/done/cancelled)
DELETE /api/admin/bookings/:id · /api/admin/messages/:id
```

Đưa lên internet: đọc thêm `backend/SECURITY.md` (bắt buộc đổi `ADMIN_PASS`/`ADMIN_SECRET`, chạy sau HTTPS, giới hạn `ALLOWED_ORIGIN`).

---

© 2026 QLN_Group. Bảo lưu mọi quyền.
