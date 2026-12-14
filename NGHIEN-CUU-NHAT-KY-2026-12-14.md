# Nhật ký thực hiện NgheAnTravel — Thứ Hai, 14/12/2026

**Chủ dự án:** Quang Tran  
**Thương hiệu web:** NgheAnTravel  
**Bản quyền:** © 2026 QLN_Group  
**Thư mục bàn giao:** `C:\Users\Z4-P8\Shared\NgheAnTravel\` (bản sao trong workspace: `ProjectNgheAn\`)

---

## 1. Hôm nay đã làm được những gì (theo thứ tự)

### Giai đoạn 1 — Khởi tạo & nhận diện
- Chốt danh tính trợ lý: tên “đệ của Quang”, emoji 🐺, phong cách “ít nói thừa, vào việc thẳng”.
- Giải đáp các câu hỏi nền tảng: model đang dùng (`openrouter/meta/muse-ember-1.1:free`), chi phí, cơ chế dự phòng (`google/gemini-2.5-flash`, `openrouter/free`), và việc máy tính khoá màn hình/tắt máy ảnh hưởng thế nào tới việc chạy nền.

### Giai đoạn 2 — Trang tĩnh đầu tiên
- Tạo folder dự án và trang du lịch Nghệ An tĩnh đầu tiên (HTML/CSS/JS thuần): Cửa Lò, Lan Châu, Kim Liên, Pù Mát, Con Cuông, Quỳnh Lưu, lịch trình 3 ngày, ẩm thực, kinh nghiệm, FAQ.

### Giai đoạn 3 — Nâng lên full-stack
- Thêm **backend Node.js thuần** (không cài thư viện ngoài): REST API cho điểm đến/món ăn/lịch trình, `POST /api/bookings`, `POST /api/messages`, lưu trữ lúc đầu bằng JSON.
- Nối frontend gọi API: danh sách điểm đến tải động từ backend, ô tìm kiếm + lọc khu vực, form đặt tour và liên hệ có thông báo kết quả.
- Kiểm chứng thật bằng lệnh gọi API (health, lọc, chi tiết, đặt tour 201, dữ liệu sai 400).

### Giai đoạn 4 — Chuyển SQLite + đăng nhập + trang quản trị
- Chuyển lưu trữ sang **SQLite** bằng `node:sqlite`: tự nhập dữ liệu JSON cũ vào DB lần đầu.
- Thêm **đăng nhập admin** (token ký HMAC, sống 8 giờ) và trang quản trị xem/đổi trạng thái/xoá đơn + tin nhắn tại `frontend/admin/`.
- Kiểm chứng đủ vòng: chưa login 401 → login sai 401 → login đúng 200 → xem/đổi/xoá đơn thành công.
- Copy dự án sang Shared; ghi rõ hạn chế ghi trực tiếp vào Desktop cá nhân.

### Giai đoạn 5 — Tách frontend/backend riêng biệt + file hướng dẫn
- Tách hẳn `frontend/` và `backend/`; backend gộp thành **một file `server.js`** (API-only, CORS cho frontend mở qua `file://`).
- Viết `HUONG-DAN-CHAY.md` và README ở gốc/frontend/backend: cách chạy từng phần, thứ tự backend trước → frontend sau.

### Giai đoạn 6 — Đổi giao diện sang phong cách tạp chí
- Bỏ mẫu “AI template” cũ (gradient, card đều tăm tắp, emoji tràn lan).
- Làm lại theo hướng tạp chí du lịch: nền giấy, ảnh bìa lớn, mục lục đánh số, ghi chú lề, nhật ký hành trình, thực đơn đánh số — giữ nguyên mọi `id`/endpoint để form và admin không vỡ.

### Giai đoạn 7 — Gắn bản đồ
- Thêm `lat`/`lng` cho 6 điểm đến; bản đồ Leaflet + OpenStreetMap với ghim từng điểm, popup chi tiết.
- (Trung gian) đã có tính tuyến lái xe từ TP. Vinh bằng OSRM — **sau này theo yêu cầu đã bỏ**, xem giai đoạn 10.

### Giai đoạn 8 — Đổi tên thương hiệu
- Đổi toàn bộ hiển thị thành **NgheAnTravel** (title, masthead, footer, admin, README, log backend).
- Đổi thư mục bàn giao trong Shared thành `NgheAnTravel\`. (Thư mục cũ `Shared\ProjectNgheAn` chưa xoá được tự động vì Windows khoá quyền xoá — cần xoá tay nếu muốn gọn.)

### Giai đoạn 9 — Tester review & sửa toàn diện
Đóng vai tester người dùng nghiêm khắc, ghi nhận và sửa hết:
- Bản đồ: bỏ `alert()`, thông báo inline dưới bản đồ, trạng thái mất mạng rõ ràng, ghim/popup tối ưu điện thoại.
- Nội dung: ghi rõ nguồn gốc điểm số và giá; ảnh bìa thừa nhận là ảnh minh hoạ Unsplash.
- UX: thêm bước xem lại trước khi gửi form đặt tour; tô đậm điểm đến đã chọn; banner đỏ khi backend tắt.
- Accessibility: nhãn màn hình cho ô tìm/lọc, `autocomplete`, focus hiện rõ, vùng chạm bản đồ lớn hơn.
- Bảo mật: chặn đăng nhập sai 5 lần/10 phút (429), chặn ngày đi ở quá khứ, escape dữ liệu ở trang admin, file `backend/SECURITY.md`.

### Giai đoạn 10 — Nâng độ tin cậy nội dung (mục tiêu 7–8/10)
- Đo lại quãng đường/thời gian lái từ TP. Vinh bằng **OSRM/OpenStreetMap**: Cửa Lò 18 km/17 phút, Kim Liên 17 km/14 phút, Quỳnh Lưu 66 km/54 phút, Con Cuông 119 km/1h47, Pù Mát 152 km/gần 2h45.
- Mỗi điểm đến có thêm: `routeFromVinh`, `routeBasis`, `bestTime`, `caveat`, `sources`, `verifiedAt`, `priceConfidence`.
- Thêm mục “Nguồn & giới hạn kiểm chứng” (đã đối chiếu / ước lượng biên tập / chưa kiểm chứng) và link nguồn ở footer (Cổng TTĐT Nghệ An, Tổng cục Du lịch, OSRM).
- Nâng bộ test tự động lên **17/17 đạt**.

### Giai đoạn 11 — Xử lý font tiếng Việt (lỗi dấu bị tách)
- Triệu chứng lặp lại: chữ “đến” hiện “đế n”, “lần đầu” tách dấu — do serif subset vietnamese tách dấu tổ hợp, trình duyệt ghép lệch.
- Giải pháp dứt điểm: tải font local (`Be Vietnam Pro` + serif) với subset `vietnamese`, sinh `fonts.css` có `unicode-range`.
- Sau khi thử Noto Serif Display vẫn bị cache/font trộn, chốt phương án an toàn: **toàn bộ tiêu đề dùng Be Vietnam Pro (sans)**, bỏ serif khỏi mọi heading; chỉ còn khai báo serif dự phòng trong biến CSS, không áp cho chữ hiển thị.

### Giai đoạn 12 — Chuẩn hoá lần cuối & chống cache
- Đọc soát lại toàn bộ: sửa số km lệch (16→18, 14→17, 110→119), sửa thứ tự đánh số chương 01–08 liền mạch, sửa câu chữ trong mục nguồn.
- Ép bỏ cache bằng nhiều lớp: đổi tên file CSS (`style-v6.css`), thêm thẻ `Cache-Control: no-store`, tăng `?v=` — vì tab `file://` giữ HTML/CSS cũ rất dai.
- Gộp file HTML mới thành **`index.html` chính thức duy nhất** (xoá bản `index-v6.html` trùng lặp) ở cả workspace lẫn Shared.

### Giai đoạn 13 — Đơn giản hoá bản đồ (theo yêu cầu cuối ngày)
- Bỏ hoàn toàn tính chỉ đường (OSRM route) và nút đường đi.
- Bỏ lớp “Chi tiết (Voyager)” và “Đường xá (OSM)” dày đặc.
- Chỉ giữ ghim địa điểm trên 3 lớp nền đơn giản: **Đơn giản (OSM)** mặc định, **Vệ tinh**, **Địa hình**.

### Giai đoạn 14 — Hoàn thiện bàn giao
- Thêm dòng bản quyền ở cuối footer: **© 2026 QLN_Group. Bảo lưu mọi quyền.**
- Viết lại `HUONG-DAN-CHAY.md` khớp 100% bản hiện tại (cấu trúc file, cách chạy, bản đồ ghim thuần, test tự động, xử lý lỗi, API).
- Viết file nhật ký này.

**Kết quả kiểm chứng cuối ngày:**
- Cú pháp JS: kiểm tra bằng `node --check` — đạt.
- Test API tự động `node backend/test.js`: **17 đạt, 0 lỗi**.
- Backend đang chạy ở `http://localhost:3000` (tiến trình nền; restart Gateway/máy thì tắt theo, chạy lại bằng `node backend/server.js`).

---

## 2. Từng file làm công việc gì

### Thư mục gốc dự án
| File | Công việc |
|---|---|
| `HUONG-DAN-CHAY.md` | Hướng dẫn chạy frontend/backend cho người mới: thứ tự bật backend → mở frontend, cách chạy máy chủ tĩnh cổng 5173, trang admin, bản đồ, test tự động, xử lý lỗi, bảng API, checklist bảo mật. |
| `README.md` | Tóm tắt nhanh cấu trúc + cách chạy tối thiểu; trỏ sang `HUONG-DAN-CHAY.md` để xem chi tiết. |
| `NGHIEN-CUU-NHAT-KY-2026-12-14.md` | File nhật ký hôm nay (file này): đã làm gì, từng file dùng để làm gì, còn thiếu gì để lên mức sản phẩm thật. |

### `frontend/` — Giao diện người dùng xem trên trình duyệt
| File | Công việc |
|---|---|
| `frontend/index.html` | Trang chính duy nhất: bìa tạp chí, dải thông tin nhanh, mục 01 điểm đến (tải từ API), 02 lịch trình, 03 ẩm thực, 04 nhớ mang theo, 05 bản đồ, 06 đặt chỗ, 07 nguồn & giới hạn, 08 FAQ, footer + bản quyền QLN_Group. Nạp `assets/fonts.css`, Leaflet CDN, `assets/style-v6.css`, `assets/app.js`, `assets/map.js`. |
| `frontend/assets/style-v6.css` | Toàn bộ giao diện hiện hành: nền giấy, typography Be Vietnam Pro, bìa, chương mục đánh số, danh sách điểm đến dạng bài viết, nhật ký hành trình, thực đơn, checklist, phiếu đặt tour, FAQ, bản đồ, banner lỗi backend, responsive mobile. |
| `frontend/assets/style.css` | Bản CSS cũ giữ lại làm dự phòng/lịch sử — trang hiện **không** nạp file này nữa (đã chuyển sang `style-v6.css` để tránh cache). |
| `frontend/assets/fonts.css` | Khai báo `@font-face` local: Be Vietnam Pro (cho chữ thường + mọi tiêu đề) và Noto Serif Display (biến serif dự phòng), kèm `unicode-range` subset tiếng Việt để dấu hiển thị đúng, `font-display: swap`. |
| `frontend/assets/fonts/*.woff2` | 22 file font con đã tải về local (tổng ~330 KB phần Be Vietnam Pro + Noto): chạy offline, không phụ thuộc Google Fonts CDN. |
| `frontend/assets/fonts/faces.json` | Danh sách metadata các font-face (họ font, subset, weight, style, tên file) — dùng để sinh lại `fonts.css` nếu cần. |
| `frontend/assets/app.js` | Logic trang chính: hằng số `API_BASE`, tải điểm đến từ `/api/destinations` kèm tìm kiếm/lọc khu vực, render dạng bài viết (đường từ Vinh, thời điểm đẹp, lưu ý, giá + điểm biên tập), nút “Xem trên bản đồ” và “Đặt điểm đến này” (tô đậm điểm đã chọn), form đặt tour 2 bước xem-lại-trước-khi-gửi, form liên hệ, banner khi backend tắt. |
| `frontend/assets/map.js` | Logic bản đồ: Leaflet + OpenStreetMap, **chỉ ghim địa điểm** (6 điểm + mốc TP. Vinh), popup mô tả/giá, 3 lớp nền Đơn giản/Vệ tinh/Địa hình, hook `window.__focusOnMap(id)` để danh sách bay tới ghim. Không chỉ đường. |
| `frontend/admin/index.html` | Trang quản trị: form đăng nhập, khối thống kê (tổng đơn/chờ xác nhận/tin nhắn), bảng đơn đặt tour và bảng tin nhắn liên hệ. Dùng CSS dùng chung `style-v6.css`. |
| `frontend/admin/app.js` | Logic admin: lưu token ở `localStorage`, gọi các API `/api/admin/*` kèm header Bearer, render bảng có escape chống XSS, đổi trạng thái đơn (xác nhận/hoàn thành/huỷ), xoá đơn/tin nhắn sau khi hỏi xác nhận. |
| `frontend/README.md` | Ghi chú ngắn: frontend là tĩnh, mở `index.html` trực tiếp được, cần backend cổng 3000 đang chạy để có dữ liệu/form. |

### `backend/` — Máy chủ xử lý dữ liệu
| File | Công việc |
|---|---|
| `backend/server.js` | **File trung tâm duy nhất** (~430 dòng): dữ liệu 6 điểm đến/6 món ăn/lịch trình kèm nguồn kiểm chứng; SQLite (`node:sqlite`); API công khai (health, destinations + lọc/tìm, foods, itineraries, regions, bookings, messages); đăng nhập admin HMAC + guards; chặn đăng nhập sai 5 lần/10 phút; validate đầu vào (email, ngày không quá khứ, số khách 1–50, độ dài trường); header bảo mật; CORS. Chạy bằng `node backend/server.js`, cổng 3000. |
| `backend/test.js` | Bộ test hồi quy tự động: tự bật backend ở cổng 3107 rồi kiểm tra 17 mục (health, dữ liệu có lat/lng + nguồn, lọc khu vực, chi tiết 200/404, đặt tour hợp lệ 201/sai 400, ngày quá khứ bị chặn, admin 401/200, stats, rate-limit 429), in kết quả và tự tắt tiến trình test. |
| `backend/SECURITY.md` | Checklist bảo mật khi đưa lên internet: bắt buộc đổi `ADMIN_PASS`/`ADMIN_SECRET`, chạy sau HTTPS, giới hạn `ALLOWED_ORIGIN`, cập nhật token; kèm ghi chú các giới hạn còn lại (đếm đăng nhập trong RAM, token ở localStorage…). |
| `backend/package.json` | Khai báo `main` và script `start`/`test`; dự án không phụ thuộc thư viện ngoài nên thực tế chỉ cần `node server.js` trực tiếp. |
| `backend/nghean.db` | Cơ sở dữ liệu SQLite thật: bảng `bookings` (đơn đặt tour, có trạng thái) và `messages` (tin liên hệ). Tự sinh khi backend chạy lần đầu; restart không mất dữ liệu. |
| `backend/README.md` | Ghi chú ngắn cho backend: cách chạy, biến môi trường, tóm tắt API, trỏ sang `SECURITY.md` và `HUONG-DAN-CHAY.md`. |

---

## 3. Cách hệ thống hoạt động (một vòng người dùng thật)

1. Người dùng mở `frontend/index.html` → trình duyệt tải CSS/font local + Leaflet.
2. `app.js` gọi `GET http://localhost:3000/api/destinations` → backend đọc 6 điểm đến trong `server.js` → trả JSON kèm toạ độ, giá có nguồn, lưu ý.
3. Trang render danh sách; `map.js` gọi cùng API để vẽ ghim lên bản đồ OSM.
4. Người dùng bấm “Đặt điểm đến này” → điểm được tô đậm, form tự điền; nhập thông tin → bấm gửi lần 1 hiện phần xem lại → bấm lần 2 mới `POST /api/bookings` → backend validate → lưu vào SQLite → trả mã đặt.
5. Admin mở `frontend/admin/index.html`, đăng nhập → backend cấp token → admin xem đơn, đổi trạng thái, xoá khi cần.

---

## 4. Còn thiếu gì để lên mức sản phẩm thật (8/10 trở lên)

- Ảnh thật chụp tại Cửa Lò/sông Giăng/Pù Mát thay ảnh bìa minh hoạ Unsplash.
- Đánh giá thật của khách đã đi (có tên, ngày đi) thay điểm biên tập tự chấm.
- Bảng giá thật chụp/tải từ điểm dịch vụ (thuyền sông Giăng, tour Pù Mát) thay ước lượng độ tin cậy thấp.
- Thông tin liên hệ công khai của đơn vị tổ chức (hotline/email cố định, quy trình cọc/huỷ rõ ràng).
- Khi đưa lên internet: HTTPS, đổi mật khẩu/secret admin, giới hạn CORS theo domain thật (chi tiết trong `backend/SECURITY.md`).
- Dọn thư mục cũ `Shared\ProjectNgheAn` bằng tay (Windows đang khoá quyền xoá tự động) để tránh nhầm bản.

---

© 2026 QLN_Group. Bảo lưu mọi quyền.
