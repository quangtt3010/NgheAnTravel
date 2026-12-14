# NgheAnTravel — Ghi chú bảo mật (đọc trước khi đưa lên internet)

Bản hiện tại chạy tốt ở máy nhà/local. Đưa ra ngoài internet thì bắt buộc làm đủ các mục dưới đây.

## Bắt buộc trước khi public

1. **Đổi mật khẩu admin** — không dùng mặc định `admin/nghean123`:
   ```powershell
   $env:ADMIN_PASS = "mật khẩu dài, ngẫu nhiên"
   $env:ADMIN_SECRET = "chuỗi bí mật dài khác, dùng để ký token"
   node backend/server.js
   ```
   Khi `NODE_ENV=production` mà chưa đặt `ADMIN_PASS`, backend sẽ từ chối đăng nhập (trả 503) thay vì dùng mật khẩu mặc định.
2. **Chạy sau HTTPS** — đặt backend sau reverse proxy (Caddy/Nginx/Cloudflare Tunnel) có chứng chỉ TLS. Token đăng nhập đi qua HTTP trần sẽ bị nghe trộm.
3. **Giới hạn CORS** — đặt `ALLOWED_ORIGIN=https://ten-mien-cua-ban` thay cho mặc định `*`.
4. **Đổi secret định kỳ** — đổi `ADMIN_SECRET` sẽ vô hiệu toàn bộ token cũ (admin phải đăng nhập lại). Token sống 8 giờ.

## Đã có sẵn trong code

- Đăng nhập admin bằng token ký HMAC-SHA256, so sánh mật khẩu bằng `timingSafeEqual`.
- Chặn dò mật khẩu: sai 5 lần trong 10 phút từ một IP thì khoá tạm (429), đúng thì xoá bộ đếm.
- Validate đầu vào: tên/email/số điện thoại, ngày không ở quá khứ, số khách 1–50, cắt độ dài tối đa từng trường.
- Header `X-Content-Type-Options: nosniff`, `Cache-Control: no-store` cho API.
- Trang admin escape dữ liệu người dùng trước khi hiển thị (chống stored XSS qua form).

## Giới hạn còn lại (biết trước để khỏi bất ngờ)

- Bộ đếm đăng nhập sai nằm trong bộ nhớ tiến trình: restart backend là đếm lại từ đầu; chạy nhiều tiến trình thì mỗi tiến trình đếm riêng.
- Lưu token ở `localStorage` của trình duyệt: tiện cho demo, nhưng trang nào bị XSS vẫn lấy được token. Lên thật nên dùng cookie `HttpOnly + Secure`.
- SQLite một file: đủ cho lượng truy cập nhỏ; lớn hơn thì chuyển Postgres và thêm phân quyền nhiều admin.
- Chưa có sao lưu tự động: tự sao chép file `backend/nghean.db` theo lịch của bạn.

## Chạy production tối thiểu

```powershell
$env:NODE_ENV = "production"
$env:ADMIN_PASS = "...."
$env:ADMIN_USER = "admin"
$env:ADMIN_SECRET = "...."
$env:ALLOWED_ORIGIN = "https://ngheantravel.example.com"
$env:PORT = 3000
node backend/server.js
```
