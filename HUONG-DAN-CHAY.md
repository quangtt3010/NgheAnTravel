# NgheAnTravel — Cách chạy Frontend (React + TypeScript) & Backend

Web du lịch Nghệ An, tách frontend/backend. Backend là 1 file Node.js thuần;
frontend là React + TypeScript build bằng Vite.

```
NgheAnTravel/
├── frontend/                 React + TypeScript (Vite)
│   ├── index.html            Khung HTML gốc (Vite entry)
│   ├── vite.config.ts        Dev server 5173 + proxy /api -> backend 3000
│   ├── tsconfig*.json        Cấu hình TypeScript (strict)
│   ├── package.json          Scripts: dev / build / preview / typecheck
│   ├── public/
│   │   ├── fonts.css         Khai báo font local
│   │   ├── fonts/            Be Vietnam Pro + Noto Serif Display (.woff2, subset tiếng Việt)
│   │   └── favicon.svg
│   ├── src/
│   │   ├── main.tsx          Entry React
│   │   ├── App.tsx           Định tuyến tối giản: "/" trang chủ, "/admin" quản trị
│   │   ├── api.ts            Client gọi API (typed, có ApiError)
│   │   ├── types.ts          Kiểu dữ liệu dùng chung (Destination, Booking,...)
│   │   ├── utils/format.ts          Định dạng tiền/phút/ngày
│   │   ├── data/fallback.ts  Dữ liệu dự phòng khi backend chưa chạy
│   │   ├── styles/home.css        Giao diện tạp chí (trang chủ + bản đồ)
│   │   ├── admin.css         Giao diện trang quản trị
│   │   ├── components/       DestinationCard, TripMap (Leaflet), BookingForm, ContactForm, ChapterHead
│   │   └── features/          home/HomePage + admin/pages/AdminPage (theo tính năng)
│   └── dist/                 Bản build production (sinh bằng npm run build — không commit)
└── backend/
    ├── server.js             Backend duy nhất: API + SQLite + auth admin + phục vụ frontend/dist
    ├── test.js               Test hồi quy: node backend/test.js
    ├── SECURITY.md           Checklist bảo mật khi lên internet
    ├── package.json
    └── nghean.db             Database (tự sinh lần đầu chạy)
```

Yêu cầu: **Node.js >= 22** (backend dùng `node:sqlite` tích hợp sẵn, không cần cài thư viện cho backend).
Frontend cần `npm install` trong thư mục `frontend/` (React, Vite, TypeScript, Leaflet).

> Lưu ý trên Windows/PowerShell: nếu `npm` bị chặn bởi Execution Policy (`npm.ps1`),
> hãy dùng `npm.cmd` thay cho `npm` (vd `npm.cmd run dev`).

---

## 1) Chạy BACKEND (bắt buộc, làm trước)

```powershell
cd NgheAnTravel\backend
node server.js
```

Thấy dòng này là thành công:

```
✅ NgheAnTravel BACKEND chạy tại http://localhost:3000
```

Backend phục vụ cả API lẫn bản build frontend (thư mục `frontend/dist/`) trên cùng cổng 3000.
Nếu mở `http://localhost:3000/` mà thấy JSON hướng dẫn build thì nghĩa là chưa build frontend —
làm bước 2 bên dưới rồi tải lại trang.

Biến môi trường hữu ích: `PORT` (mặc định 3000), `DB_FILE`, `ADMIN_USER`, `ADMIN_PASS`,
`ADMIN_SECRET`, `ALLOWED_ORIGIN`, `FRONTEND_DIST` (đường dẫn thư mục build, mặc định `../frontend/dist`),
`NODE_ENV=production` (chặn đăng nhập bằng mật khẩu mặc định).

---

## 2) Chạy FRONTEND

### Cách A — Production (khuyến nghị khi chạy thật): build 1 lần, backend phục vụ luôn

```powershell
cd NgheAnTravel\frontend
npm.cmd install        # chỉ lần đầu (hoặc khi package.json thay đổi)
npm.cmd run build      # sinh frontend/dist/
```

Rồi mở trình duyệt: **http://localhost:3000/** — trang chủ và **http://localhost:3000/admin**
đều do backend phục vụ. Muốn đổi nội dung thì sửa code trong `src/`, build lại, tải lại trang (Ctrl+F5).

Kiểm tra kiểu trước khi build: `npm.cmd run typecheck`.

### Cách B — Phát triển (hot-reload): Vite dev server ở cổng 5173

Chạy backend ở terminal 1 (bước 1), rồi ở terminal 2:

```powershell
cd NgheAnTravel\frontend
npm.cmd install        # chỉ lần đầu
npm.cmd run dev
```

Mở **http://localhost:5173/**. Vite tự proxy `/api` sang backend cổng 3000 nên form đặt chỗ,
bản đồ và admin dùng được ngay. Sửa code trong `src/` là trang tự cập nhật (HMR).

Xem bản build thử bằng preview: `npm.cmd run preview` (cổng 5173, vẫn proxy sang backend).

---

## 3) Đăng nhập QUẢN TRỊ

Mở `http://localhost:3000/admin` (production) hoặc `http://localhost:5173/admin` (đang dev).

- Mặc định demo: tài khoản `admin` / mật khẩu `nghean123`
- Đổi mật khẩu thật: đặt biến `ADMIN_PASS` (và `ADMIN_SECRET`) **trước** khi chạy backend,
  rồi khởi động lại backend. Khi `NODE_ENV=production` mà chưa đặt `ADMIN_PASS`, backend sẽ
  từ chối đăng nhập bằng mật khẩu mặc định.

Trang quản trị gồm: thống kê (tổng đơn / chờ xác nhận / tin nhắn), bảng đơn đặt tour
(xác nhận / hoàn thành / hủy / xóa) và bảng tin nhắn liên hệ (xóa). Token đăng nhập
lưu ở `localStorage` của trình duyệt trong 8 giờ.

---

## 4) API chính (backend cổng 3000)

| Phương thức | Đường dẫn | Ghi chú |
|---|---|---|
| GET | `/api/health` | Kiểm tra máy chủ sống |
| GET | `/api/destinations?q=&region=` | Danh sách điểm đến (lọc theo từ khóa / khu vực) |
| GET | `/api/destinations/:id` | Chi tiết 1 điểm đến |
| GET | `/api/foods` | Món ăn đặc sản |
| GET | `/api/itineraries` | Lịch trình mẫu 3 ngày |
| GET | `/api/regions` | Danh sách khu vực (Đông, Trung tâm, Tây, Bắc...) |
| POST | `/api/bookings` | Gửi phiếu đặt tour (name, email, phone, destinationId, date, guests, note) |
| POST | `/api/messages` | Gửi tin nhắn liên hệ (name, email, message) |
| POST | `/api/admin/login` | Đăng nhập admin -> trả `token` |
| GET | `/api/admin/stats` · `/api/admin/bookings` · `/api/admin/messages` | Cần header `Authorization: Bearer <token>` |
| PATCH / DELETE | `/api/admin/bookings/:id` | Đổi trạng thái đơn / xóa đơn |
| DELETE | `/api/admin/messages/:id` | Xóa tin nhắn |

Phản hồi lỗi chung: `{ "error": "...", "errors": [...] }` — frontend hiển thị trực tiếp cho người dùng.

---

## 5) Kiểm tra nhanh

```powershell
cd NgheAnTravel
node backend\test.js                     # 17 test hồi quy API (tự bật/tắt backend trên cổng 3107)
cd frontend
npm.cmd run typecheck                    # kiểm tra kiểu TypeScript
npm.cmd run build                        # typecheck + build production vào dist/
```

---

## 6) Xử lý lỗi thường gặp

- **Trang trắng / banner "Chưa kết nối được máy chủ"**: backend chưa chạy. Chạy lại
  `node backend\server.js` ở thư mục `backend/`, rồi tải lại trang (Ctrl+F5).
  (Trang chủ vẫn đọc được bằng dữ liệu dự phòng trong `src/fallback-data.ts`.)
- **Mở cổng 3000 thấy JSON thay vì web**: chưa build frontend. Chạy `npm.cmd run build`
  trong `frontend/` (hoặc dùng `npm.cmd run dev` ở cổng 5173 để phát triển).
- **`/admin` báo 404 hoặc mở ra trang chủ**: backend chưa phục vụ `frontend/dist/`
  (chưa build) — build lại rồi mở đúng `http://localhost:3000/admin`.
- **Bản đồ không hiện hình nền**: cần mạng để tải tile OpenStreetMap/Esri/OpenTopoMap;
  khi offline trang hiện ghi chú và phần chữ vẫn đọc bình thường.
- **`npm` bị PowerShell chặn (`npm.ps1`)**: dùng `npm.cmd` thay cho `npm`.
- **Sai tài khoản/mật khẩu admin**: kiểm tra `ADMIN_USER`/`ADMIN_PASS` đặt lúc chạy backend;
  nếu đặt sai quá 5 lần trong 10 phút từ cùng một IP sẽ bị chặn tạm thời (429) — chờ rồi thử lại.
- **Không build được vì lỗi kiểu**: chạy `npm.cmd run typecheck` trong `frontend/` để xem dòng lỗi cụ thể.
