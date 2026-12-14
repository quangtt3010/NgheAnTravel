# Frontend — NgheAnTravel

Thư mục chứa giao diện tĩnh: `index.html` (trang du lịch), `assets/` (CSS/JS), `admin/` (trang quản trị).

## Cách chạy

Không cần máy chủ riêng — mở thẳng `index.html` bằng trình duyệt là xem được.
Trang sẽ tự gọi API backend tại `http://localhost:3000`
(cấu hình ở `assets/app.js` và `admin/app.js`: biến `API_BASE`).

**Lưu ý:** backend phải đang chạy trước (`cd ..\backend` → `node server.js`),
nếu không trang sẽ báo "Không kết nối được máy chủ" và không tải được điểm đến.

Muốn chạy bằng máy chủ tĩnh riêng (VD cổng 5173), xem `..\HUONG-DAN-CHAY.md` mục 2, Cách B.
