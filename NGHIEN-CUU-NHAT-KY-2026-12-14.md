# Nhật ký thực hiện NgheAnTravel — 14–15/12/2026

**Chủ dự án:** Quang Tran  
**Thương hiệu web:** NgheAnTravel  
**Bản quyền:** © 2026 NgheAnTravel  
**Thư mục bàn giao:** `C:\Users\Z4-P8\Shared\NgheAnTravel\`  
**GitHub:** https://github.com/quangtt3010/NgheAnTravel  
**Commit mới nhất:** `8a78d85` (15/12/2026 — bản góp ý + ảnh thật + nền toàn trang + sửa bản đồ/footer + vá API theo tester siêu khó tính, 8.1/10)

> File này được cập nhật sang mốc **15/12/2026** theo yêu cầu của chủ dự án ("cập nhật lại nhật ký"). Các giai đoạn 1–14 của ngày 14/12 vẫn đúng về mặt lịch sử; phần ngày 15/12 ghi tiếp ở mục 5, trạng thái hiện tại ở mục 6 và bảng file hiện tại ở mục 7.

---

## 1. Ngày 14/12/2026 đã làm được những gì (theo thứ tự)

### Giai đoạn 1 — Khởi tạo & nhận diện
- Chốt danh tính trợ lý: tên “đệ của Quang”, emoji 🐺, phong cách “ít nói thừa, vào việc thẳng”.
- Giải đáp các câu hỏi nền tảng: model đang dùng (`openrouter/meta/muse-ember-1.1:free`), chi phí, cơ chế dự phòng, và việc máy tính khoá màn hình/tắt máy ảnh hưởng thế nào tới việc chạy nền.

### Giai đoạn 2 — Trang tĩnh đầu tiên
- Tạo folder dự án và trang du lịch Nghệ An tĩnh đầu tiên (HTML/CSS/JS thuần): Cửa Lò, Lan Châu, Kim Liên, Pù Mát, Con Cuông, Quỳnh Lưu, lịch trình 3 ngày, ẩm thực, kinh nghiệm, FAQ.

### Giai đoạn 3 — Nâng lên full-stack
- Thêm **backend Node.js thuần** (không cài thư viện ngoài): REST API cho điểm đến/món ăn/lịch trình, `POST /api/bookings`, `POST /api/messages`, lưu trữ lúc đầu bằng JSON.
- Nối frontend gọi API: danh sách điểm đến tải động từ backend, ô tìm kiếm + lọc khu vực, form đặt tour và liên hệ có thông báo kết quả.
- Kiểm chứng thật bằng lệnh gọi API (health, lọc, chi tiết, đặt tour 201, dữ liệu sai 400).

### Giai đoạn 4 — Chuyển SQLite + đăng nhập + trang quản trị
- Chuyển lưu trữ sang **SQLite** bằng `node:sqlite`: tự nhập dữ liệu JSON cũ vào DB lần đầu.
- Thêm **đăng nhập admin** (token ký HMAC, sống 8 giờ) và trang quản trị xem/đổi trạng thái/xoá đơn + tin nhắn.
- Kiểm chứng đủ vòng: chưa login 401 → login sai 401 → login đúng 200 → xem/đổi/xoá đơn thành công.
- Copy dự án sang Shared; ghi rõ hạn chế ghi trực tiếp vào Desktop cá nhân.

### Giai đoạn 5 — Tách frontend/backend riêng biệt + file hướng dẫn
- Tách hẳn `frontend/` và `backend/`; backend gộp thành **một file `server.js`**.
- Viết `HUONG-DAN-CHAY.md` và README ở gốc/frontend/backend: cách chạy từng phần, thứ tự backend trước → frontend sau.

### Giai đoạn 6 — Đổi giao diện sang phong cách tạp chí
- Bỏ mẫu “AI template” cũ (gradient, card đều tăm tắp, emoji tràn lan).
- Làm lại theo hướng tạp chí du lịch: nền giấy, ảnh bìa lớn, mục lục đánh số, ghi chú lề, nhật ký hành trình, thực đơn đánh số — giữ nguyên mọi `id`/endpoint để form và admin không vỡ.

### Giai đoạn 7 — Gắn bản đồ
- Thêm `lat`/`lng` cho 6 điểm đến; bản đồ Leaflet + OpenStreetMap với ghim từng điểm, popup chi tiết.
- (Trung gian) đã có tính tuyến lái xe từ TP. Vinh bằng OSRM — **sau này theo yêu cầu đã bỏ**, xem giai đoạn 10/13.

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
- Thêm mục “Nguồn & giới hạn kiểm chứng” (đã đối chiếu / ước lượng biên tập / chưa kiểm chứng) và link nguồn ở footer.
- Nâng bộ test tự động lên **17/17 đạt**.

### Giai đoạn 11 — Xử lý font tiếng Việt (lỗi dấu bị tách)
- Triệu chứng lặp lại: chữ “đến” hiện “đế n”, “lần đầu” tách dấu — do serif subset vietnamese tách dấu tổ hợp, trình duyệt ghép lệch.
- Giải pháp dứt điểm: tải font local (`Be Vietnam Pro` + serif) với subset `vietnamese`, sinh `fonts.css` có `unicode-range`.
- Sau khi thử Noto Serif Display vẫn bị cache/font trộn, chốt phương án an toàn: **toàn bộ tiêu đề dùng Be Vietnam Pro (sans)**, bỏ serif khỏi mọi heading; chỉ còn khai báo serif dự phòng trong biến CSS, không áp cho chữ hiển thị.

### Giai đoạn 12 — Chuẩn hoá lần cuối & chống cache
- Đọc soát lại toàn bộ: sửa số km lệch (16→18, 14→17, 110→119), sửa thứ tự đánh số chương 01–08 liền mạch, sửa câu chữ trong mục nguồn.
- Ép bỏ cache bằng nhiều lớp: đổi tên file CSS (`style-v6.css`), thêm thẻ `Cache-Control: no-store`, tăng `?v=` — vì tab `file://` giữ HTML/CSS cũ rất dai.
- Gộp file HTML mới thành **`index.html` chính thức duy nhất** ở cả workspace lẫn Shared.

### Giai đoạn 13 — Đơn giản hoá bản đồ (theo yêu cầu cuối ngày)
- Bỏ hoàn toàn tính chỉ đường (OSRM route) và nút đường đi.
- Bỏ lớp “Chi tiết (Voyager)” và “Đường xá (OSM)” dày đặc.
- Chỉ giữ ghim địa điểm trên 3 lớp nền đơn giản: **Đơn giản (OSM)** mặc định, **Vệ tinh**, **Địa hình**.

### Giai đoạn 14 — Hoàn thiện bàn giao ngày 14/12
- Thêm dòng bản quyền ở cuối footer: **© 2026 QLN_Group. Bảo lưu mọi quyền.** *(đã thay đổi ngày 15/12, xem mục 5.8)*
- Viết lại `HUONG-DAN-CHAY.md` khớp bản hiện tại; viết file nhật ký này.

---

## 2. Ngày 15/12/2026 — Từ bản tĩnh sang React + TypeScript và các vòng kiểm thử

### 5.0. Khởi động ngày 15/12: kiểm tra trạng thái push GitHub
- Ngày 14/12 dự án lần đầu được đẩy lên GitHub: repo `quangtt3010/NgheAnTravel`, commit đầu `db55283`.
- Phát hiện máy agent chưa từng đăng nhập GitHub (`gh` chưa cài, credential trống) nên lệnh push treo ở bước xác thực.
- Nguyên nhân gốc được chủ dự án chỉ ra đúng: **GitHub không còn chấp nhận mật khẩu tài khoản thường qua HTTPS từ năm 2021** — phải dùng OAuth/token/SSH.
- Đăng nhập lại bằng **device flow** của Git Credential Manager (`git credential-manager github login --device --no-ui --username quangtt3010`): mở PTY để lấy mã, gửi mã qua Telegram, chủ dự án authorize trên máy của mình — không gửi password/token qua chat.
- Push thành công; xác minh qua GitHub API: remote có commit `db55283`, working tree sạch.
- **Quy tắc lâu dài được ghi vào `USER.md`:** khi chủ dự án nhắn **“github”** thì trợ lý tự động commit thay đổi còn dở, push lên GitHub và báo kết quả, không hỏi thêm.

### 5.1. Chuyển frontend từ HTML/CSS/JS thuần sang React + TypeScript (Vite)
- Giữ nguyên backend Node.js + SQLite; thay toàn bộ frontend vanilla bằng **Vite + React 19 + TypeScript (strict) + Leaflet qua npm** (thay CDN).
- Cấu trúc `frontend/src/` sắp xếp khoa học theo tầng + theo tính năng:
  - `types/` (`domain.ts`, `api.ts`) — kiểu dữ liệu dùng chung.
  - `api/client.ts` — client gọi API typed, có lớp `ApiError`.
  - `data/fallback.ts` — dữ liệu dự phòng khi backend chưa chạy; `data/images.ts` — ảnh theo điểm đến kèm nguồn/giấy phép.
  - `hooks/useBackendStatus.ts` — trạng thái kết nối backend dùng chung.
  - `utils/format.ts` — định dạng tiền/phút/ngày giờ.
  - `styles/` (`home.css`, `admin.css`) — tách CSS theo màn hình.
  - `components/` dùng chung: `layout/ChapterHead`, `map/TripMap`, `forms/`.
  - `features/` theo màn hình: `home/` (HomePage + `content.ts` + DestinationCard) và `admin/pages/AdminPage`.
- Backend chỉ thêm phần **phục vụ bản build `frontend/dist/` + SPA fallback cho `/admin`** (chống path traversal). API, SQLite, auth giữ nguyên.
- Xoá bản vanilla cũ (`frontend/assets`, `admin/` tĩnh, `index.html` cũ); cập nhật README, `HUONG-DAN-CHAY.md`, `.gitignore` (không commit `dist/`, `node_modules/`, `nghean.db`).
- Kiểm chứng: `npm run build` + `typecheck` sạch; backend phục vụ `/`, `/admin`, `/api/health` đều 200; test hồi quy backend **17/17 đạt**.
- Commit `68448ca` và push GitHub khi chủ dự án nhắn “github”.

### 5.2. Tester người dùng khó tính — vòng 1 (6.3/10)
- Mở trang thật ở desktop + mobile, bấm tìm/lọc, bản đồ và **gửi một phiếu đặt thật** để đánh giá như khách khó tính.
- Kết luận: trang có gu và viết tử tế, nhưng vẫn giống prototype biên tập hơn sản phẩm hoàn thiện.
- Điểm trừ chính: ảnh stock/emoji placeholder; nội dung lặp lại quá nhiều chữ “chưa khảo sát/chưa phải giá niêm yết”; mobile điều hướng chiếm nhiều diện tích và không dính; nhãn bản đồ chồng nhau; form đặt chỗ chưa có tổng tiền; lỗi ngoặc thừa ở dòng “điểm biên tập”; câu “tải trực tiếp từ máy chủ” nghe như chữ của lập trình viên.

### 5.3. Sửa theo vòng 1 — kéo các hạng mục lên khoảng 8/10
- **Ảnh:** gắn ảnh riêng cho từng điểm đến (chi tiết ở mục 5.5), thay ô emoji trống.
- **Mobile:** thu gọn header, thêm **thanh điều hướng dính** khi cuộn.
- **Bản đồ:** rút ngắn nhãn ghim; nới khung nhìn mobile.
- **Form:** thêm tạm tính `giá tham khảo × số khách`, ghi chú liên hệ, bỏ câu kỹ thuật và lỗi ngoặc thừa.
- Build + typecheck sạch; backend phục vụ bản mới 200; test hồi quy **17/17**; chấm lại khoảng **8/10** theo các hạng mục đã đánh giá.

### 5.4. Đổi hướng sản phẩm: bỏ phiếu đặt chỗ → form góp ý
- Theo chỉ đạo của chủ dự án: website chỉ là **sổ tay hướng dẫn** các điểm vui chơi, **không làm trung gian đặt tour/đặt chỗ**.
- Bỏ hẳn phiếu đặt chỗ (gồm cả component cũ), thay bằng **form góp ý về điểm đến**: họ tên, email, điểm đến muốn góp ý (kèm thông tin tham khảo nhanh), chấm sao 1–5, tháng đã đi, mức muốn quay lại, nội dung góp ý tối thiểu 10 ký tự.
- Backend thêm bảng `feedback` + API `POST /api/feedback` (validate email, điểm đến tồn tại, sao 1–5, có quay lại hay không, nội dung ≥10 ký tự) và các route quản trị xem/xoá góp ý.
- Trang quản trị đổi bảng “Đơn đặt tour” thành **“Góp ý về khu du lịch”**. API đặt chỗ cũ vẫn giữ trong backend để không phá dữ liệu/test cũ, nhưng giao diện không còn hiển thị.
- Sau đó trang trí lại form góp ý: đoạn giới thiệu trong hộp nền nhẹ, họ tên/email cùng hàng, chấm sao bằng nút bấm trực quan, tháng đi + muốn quay lại cùng hàng, đếm ký tự trực tiếp, nút gửi có trạng thái rõ.
- Kiểm chứng: gửi góp ý thật thành công, backend lưu đúng, quản trị xem được.

### 5.5. Ảnh thật xứ Nghệ — thay ảnh stock bằng ảnh có giấy phép rõ ràng
- Tìm ảnh trên **Wikimedia Commons**, kiểm tra metadata/giấy phép và **xem trực tiếp từng ảnh** trước khi dùng:
  - Bìa và thẻ Cửa Lò: bãi biển Cửa Lò ban ngày (thuyền thúng trên cát, đảo Lan Châu phía xa) — CC BY-SA.
  - Kim Liên: khu di tích với cây đa lớn — CC BY-SA.
  - Pù Mát: sông Giăng uốn quanh rừng xanh — CC0.
  - Con Cuông: đi thuyền trên sông Giăng — CC0.
  - Lan Châu và Quỳnh Lưu: chưa có ảnh chụp tại chỗ đủ rõ trong kho mở nên dùng ảnh biển minh hoạ Unsplash và **ghi rõ** ngay dưới ảnh.
- Ảnh thử ghép hai nửa (biển + rừng) bị loại vì lộ đường nối; ảnh thuyền thúng đẹp nhưng metadata không ghi địa danh Nghệ An nên cũng không dùng để tránh gán sai địa điểm.
- Ảnh được tải về `frontend/public/images/` trong repo; đổi tên file mới (`cua-lo-beach-day.jpg`, `cover-cua-lo-sunrise.jpg`...) để tránh trình duyệt giữ cache immutable cũ.
- **Nền toàn trang:** gắn ảnh sông-rừng Pù Mát làm nền cố định phía sau toàn bộ trang, phủ lớp giấy kem mờ để chữ vẫn đọc rõ; trên mobile chuyển sang nền cuộn thường cho mượt.

### 5.6. Sửa lỗi bản đồ ở Phường Trường Vinh
- Chủ dự án gửi ảnh chụp: nhãn ghim “Cửa Lò”/“Kim Liên” dạng viên thuốc dài đè lên chữ “Trường Vinh Ward” của bản đồ nền OSM.
- Thiết kế lại ghim: **chấm tròn nhỏ có biểu tượng + nhãn theo hướng riêng từng điểm** (Cửa Lò ra biển bên phải, Kim Liên sang trái, Lan Châu/Quỳnh Lưu lên trên, Con Cuông xuống dưới). Mốc TP. Vinh bỏ nhãn chữ thường trực, chỉ còn chấm đỏ, di chuột mới hiện tooltip.
- Kiểm chứng trực tiếp trên trình duyệt ở cụm Vinh–Cửa Lò–Kim Liên: nhãn nền đọc rõ, các ghim không còn chồng nhau.

### 5.7. Giữ trang quản trị + dọn hai chi tiết nhỏ chủ dự án chỉ định
- Xác nhận lại với chủ dự án: **trang admin ở `/admin` được giữ nguyên** để chủ dự án tự quản lý góp ý/câu hỏi.
- Xoá đoạn ghi chú “Mặc định demo: admin/nghean123…” trên form đăng nhập admin theo yêu cầu.
- Xoá dòng “Số 01 — Mùa biển 2026 / TP. Vinh, Nghệ An” ở đầu trang theo yêu cầu.
- Mỗi thay đổi đều build lại và mở trang kiểm chứng trực tiếp.

### 5.8. Viết lại footer cho người dùng thường
- Footer cũ lộ chữ kỹ thuật: “Frontend React + TypeScript (Vite) trong thư mục frontend/, gọi API backend ở cổng 3000… Ảnh bìa hiện là ảnh biển minh hoạ từ Unsplash… © 2026 QLN_Group”.
- Viết lại footer sạch: giới thiệu trang là sổ tay hướng dẫn (không quảng cáo/bán tour/thu tiền), nguồn tham chiếu viết đầy đủ tên cơ quan và link, hàng điều hướng nhanh, dòng bản quyền đổi thành **© 2026 NgheAnTravel**.
- Kiểm chứng bằng ảnh chụp footer mới trên trình duyệt.

### 5.9. Tester siêu khó tính — vòng sâu (6.9/10) rồi sửa và chấm lại 8.1/10
Chạy kiểm thử toàn diện trên **database tạm** (không đụng dữ liệu thật):
- Dùng thử desktop/mobile, tìm kiếm từ không khớp, bản đồ, gửi dữ liệu sai vào form, gọi API trực tiếp bằng payload phá hoại, đăng nhập admin sai đúng, đo dung lượng/tốc độ, quét chữ kỹ thuật và ảnh trùng trong bản build.
- Vòng 1 của đợt test sâu chấm **6.9/10**, bắt được các lỗi:
  1. Mục “Nguồn & giới hạn kiểm chứng” còn ghi ảnh bìa là ảnh Unsplash — sai thực tế sau khi đã thay ảnh Cửa Lò thật.
  2. Banner mất kết nối còn lộ chữ “backend cổng 3000 / node server.js”.
  3. API cho lọt tháng `2026-13` và lưu thẳng payload chứa thẻ `<script>`/`<img onerror>`.
  4. Một file ảnh bị tải trùng làm hai bản (242.335 byte ×2).
  5. Thiếu thẻ chia sẻ mạng xã hội (OG tags).
  6. Trang còn nặng (JS ~415KB, ảnh chưa nén tối ưu).
  7. Quản trị còn hiện mã kỹ thuật (`pu-mat`, “Mã: fb…”, ô “Phiếu cũ (lưu trữ)”) và bảng admin trên mobile bị bóp chữ.

**Đã sửa hết và retest:**
- Viết lại câu chữ ở mục Nguồn cho đúng sự thật ảnh; banner mất kết nối viết lại theo ngôn ngữ người dùng thường; các câu còn nhắc “backend trả về” cũng được viết lại.
- Backend: thêm kiểm tra tháng chặt (`YYYY-MM` với tháng 01–12) và **lọc bỏ thẻ HTML khỏi mọi ô nhập** (họ tên, ghi chú, nội dung góp ý/tin nhắn) trước khi lưu.
- Xoá ảnh trùng, bìa và thẻ Cửa Lò dùng chung một file.
- Thêm OG tags + Twitter card trong `index.html`.
- Nén toàn bộ ảnh xuống tối đa 1200px, chất lượng 78 (vd Kim Liên 444KB → 300KB, Cửa Lò 237KB → 154KB) bằng thư viện ảnh tạm rồi gỡ thư viện ra.
- Quản trị: dịch mã điểm đến thành tên tiếng Việt, bỏ ô “Phiếu cũ”, sửa bảng responsive trên mobile (cuộn ngang tử tế thay vì bóp dọc chữ). Header mobile thu gọn thêm.
- **Retest:** tháng 13/00, email sai, sao 9, điểm đến lạ đều bị chặn 400; payload script/img bị làm sạch thẻ, database không còn thẻ `<script>`/`<img>`; góp ý hợp lệ vẫn gửi và hiện đúng trong quản trị; build sạch, backend **17/17**, không lỗi JavaScript.
- Chấm lại: **tổng 8.1/10** (hiệu năng 7.5/10 là hạng mục thấp nhất còn lại vì JS bundle còn ~415KB).

### 5.10. Đẩy bản sửa lên GitHub (commit `8a78d85`)
- Khi chủ dự án nhắn “github”, trợ lý tự commit toàn bộ thay đổi ngày 15/12 (23 files) và push theo quy tắc đã lưu trong `USER.md`.
- Kiểm tra `package-lock.json` không bị bẩn bởi thư viện ảnh tạm trước khi commit.
- Push thành công: `68448ca..8a78d85 master -> master`; xác minh qua GitHub API: remote có 3 commit, HEAD `8a78d85`, working tree sạch.

### 5.11. Thảo luận tên miền miễn phí (chưa thực hiện)
- Đã giải thích hai hướng:
  1. **GitHub Pages** (`quangtt3010.github.io/NgheAnTravel/`) — nhanh, phù hợp xem tạm giao diện, nhưng **không chạy được backend** nên form góp ý và `/admin` sẽ không gửi/lưu dữ liệu được.
  2. Đưa cả frontend + backend lên nền tảng chạy thật (vd Render/Vercel) — dùng được đủ tính năng nhưng phức tạp hơn.
- Chủ dự án chốt **chưa cần làm bây giờ** — web vẫn chạy local ở `http://localhost:3000`, không thay đổi gì thêm.

---

## 3. Cách hệ thống hoạt động hiện tại (một vòng người dùng thật)

1. Người dùng mở trang chủ → trình duyệt tải React build + font local + nền ảnh sông-rừng mờ phía sau toàn trang.
2. Frontend gọi `GET /api/destinations` → backend trả 6 điểm đến kèm toạ độ, quãng đường từ Vinh (OSRM), thời điểm đẹp, lưu ý, giá tham khảo có ghi chú tin cậy.
3. Trang render danh sách dạng tạp chí; bản đồ Leaflet vẽ ghim chấm tròn + nhãn theo hướng từng điểm, bấm ghim hoặc nút “Xem trên bản đồ” đều mở popup chi tiết.
4. Người dùng tìm kiếm/lọc khu vực; tìm không khớp sẽ hiện thông báo nhẹ nhàng.
5. Muốn chia sẻ trải nghiệm: bấm “Góp ý về điểm này” → form tự điền điểm đó → chấm sao, chọn tháng đi/mức muốn quay lại, viết góp ý → `POST /api/feedback` → backend validate + làm sạch HTML → lưu SQLite → trả mã góp ý.
6. Admin mở `/admin`, đăng nhập (giới hạn sai 5 lần/10 phút) → xem thống kê góp ý/câu hỏi, đọc và xoá góp ý/tin nhắn khi cần. Trang admin **được giữ lại** để chủ dự án tự quản lý.

---

## 4. Còn thiếu gì để lên mức sản phẩm thật (8/10 trở lên — đã đạt 8.1/10 theo tester siêu khó tính)

- **Hiệu năng:** JS bundle còn ~415KB (chủ yếu Leaflet + React); muốn lên 9/10 thì tách thư viện bản đồ ra tải riêng khi người dùng cuộn tới mục bản đồ.
- **Ảnh thật:** Lan Châu và Quỳnh Lưu vẫn dùng ảnh minh hoạ Unsplash (đã ghi rõ) — có ảnh chụp tại chỗ sẽ trọn vẹn hơn.
- **Giá thật:** giá tour mẫu Pù Mát/Con Cuông vẫn là ước lượng tối thiểu độ tin cậy thấp, chờ bảng giá từ đơn vị tổ chức.
- **Đánh giá khách thật có kiểm duyệt:** form góp ý đã sẵn sàng thu thập; cần thêm quy trình biên tập/duyệt trước khi công khai hiển thị.
- **Đưa lên internet:** nếu muốn dùng đủ tính năng (gồm cả form góp ý) thì cần host luôn backend (Render/Vercel...), đặt `ADMIN_PASS`/`ADMIN_SECRET` thật, bật HTTPS và giới hạn CORS — chi tiết trong `backend/SECURITY.md`. GitHub Pages chỉ phù hợp xem tạm giao diện tĩnh.
- **Mật khẩu admin mặc định** `admin/nghean123` chỉ dùng cho chạy local/demo; bắt buộc đổi trước khi mở ra internet.

---

## 6. Trạng thái hiện tại (cuối ngày 15/12/2026)

- **Frontend:** React 19 + TypeScript + Vite, cấu trúc theo tầng + feature trong `frontend/src/`; giao diện tạp chí, ảnh thật xứ Nghệ, nền toàn trang là ảnh sông-rừng Pù Mát phủ mờ.
- **Backend:** Node.js thuần một file `server.js`, SQLite (`node:sqlite`), phục vụ cả bản build `frontend/dist/` trên cổng 3000.
- **Tính năng chính:** 6 điểm đến có tìm/lọc, bản đồ ghim chấm tròn không chồng nhãn nền, lịch trình 3 ngày, ẩm thực, kinh nghiệm, **form góp ý theo điểm đến** (thay phiếu đặt chỗ), form hỏi thêm, trang quản trị `/admin` xem/xoá góp ý và câu hỏi.
- **Kiểm chứng:** build + typecheck sạch; `node backend/test.js` **17/17 đạt**; tester siêu khó tính vòng 2 chấm **8.1/10** sau khi đã bắn lại toàn bộ payload phá hoại cũ.
- **Git:** 3 commit trên `master`, HEAD `8a78d85`, đã đồng bộ với `origin/master`. Quy tắc “nhắn github là tự push” đã ghi trong `USER.md`.
- **Chưa làm:** chưa đưa lên tên miền/GitHub Pages (chủ dự án quyết định để sau); JS bundle còn nặng (điểm hiệu năng 7.5/10).

---

## 7. Từng file làm công việc gì (bản cập nhật 15/12/2026)

### Thư mục gốc dự án
| File | Công việc |
|---|---|
| `HUONG-DAN-CHAY.md` | Hướng dẫn chạy frontend/backend cho người mới: production (build + backend phục vụ) và dev (Vite 5173 + backend 3000), trang admin `/admin`, API, test tự động, xử lý lỗi. |
| `README.md` | Tóm tắt nhanh cấu trúc + cách chạy tối thiểu; trỏ sang `HUONG-DAN-CHAY.md` để xem chi tiết. |
| `NGHIEN-CUU-NHAT-KY-2026-12-14.md` | File nhật ký này: lịch sử 14/12 + quá trình ngày 15/12 (React/TS, góp ý, ảnh thật, tester 8.1/10) và trạng thái hiện tại. |

### `frontend/` — React + TypeScript (Vite)
| File/Thư mục | Công việc |
|---|---|
| `frontend/index.html` | Entry Vite: khai báo `#root`, meta description, thẻ chia sẻ OG/Twitter, favicon, font local. |
| `frontend/vite.config.ts` | Dev server cổng 5173 + proxy `/api` sang backend 3000 (cả preview). |
| `frontend/tsconfig*.json` | Cấu hình TypeScript strict cho app (`src/`) và node (`vite.config.ts`). |
| `frontend/package.json` | Scripts `dev` / `build` (typecheck + vite build) / `preview` / `typecheck`; React 19, Leaflet (thư viện ảnh `sharp` chỉ cài tạm để nén ảnh rồi gỡ, không nằm trong dependencies). |
| `frontend/public/fonts.css` + `fonts/*.woff2` | Font local Be Vietnam Pro + Noto Serif Display, subset tiếng Việt, `unicode-range`. |
| `frontend/public/images/*.jpg` | Ảnh thật xứ Nghệ đã nén tối đa 1200px: bìa/thẻ Cửa Lò (`cua-lo-beach-day.jpg`), Lan Châu (minh hoạ Unsplash), Kim Liên, Pù Mát (`pu-mat-river.jpg`, đồng thời làm nền toàn trang), Con Cuông (`con-cuong-boat.jpg`), Quỳnh Lưu (minh hoạ Unsplash), bìa bình minh cũ (`cover-cua-lo-sunrise.jpg`, dự phòng). |
| `frontend/src/main.tsx` | Entry React: mount `#root`, nạp `styles/home.css` + `styles/admin.css`. |
| `frontend/src/App.tsx` | Định tuyến tối giản theo `window.location.pathname`: `/` trang chủ, `/admin` quản trị. |
| `frontend/src/types/` | `domain.ts` (Destination, Booking, ContactMessage...) + `api.ts` (FeedbackPayload, AdminStats, response types...) + barrel. |
| `frontend/src/api/client.ts` | Client API typed: destinations/regions/foods/itineraries, bookings (API cũ), messages, **feedback**, admin login/stats/feedback/messages; lớp `ApiError`. |
| `frontend/src/data/fallback.ts` | Dữ liệu dự phòng (6 điểm đến, món ăn, lịch trình) khi backend chưa chạy. |
| `frontend/src/data/images.ts` | Ảnh theo từng điểm đến + ảnh bìa, kèm `alt` và chú thích nguồn/giấy phép hiển thị dưới ảnh. |
| `frontend/src/hooks/useBackendStatus.ts` | Trạng thái kết nối backend + dữ liệu dự phòng dùng chung cho trang chủ. |
| `frontend/src/utils/format.ts` | Định dạng tiền, phút lái xe, ngày giờ. |
| `frontend/src/styles/home.css` | Giao diện tạp chí: nền ảnh sông-rừng mờ toàn trang, bìa, thanh điều hướng dính, điểm đến, nhật ký, thực đơn, checklist, form góp ý (nút sao, hàng hai cột), bản đồ ghim chấm tròn theo hướng, footer, responsive mobile. |
| `frontend/src/styles/admin.css` | Giao diện quản trị: thẻ thống kê, bảng góp ý/tin nhắn (cuộn ngang tử tế trên mobile), form đăng nhập gọn (đã bỏ ghi chú tài khoản mặc định). |
| `frontend/src/components/layout/ChapterHead.tsx` | Đầu mục chương 01–08. |
| `frontend/src/components/map/TripMap.tsx` | Bản đồ Leaflet: 3 lớp nền, ghim chấm tròn + nhãn theo hướng từng điểm, mốc TP. Vinh dạng chấm đỏ, popup chi tiết, bay tới điểm khi bấm từ danh sách. |
| `frontend/src/components/forms/FeedbackForm.tsx` | Form góp ý về điểm đến (thay phiếu đặt chỗ đã xoá): thông tin tham khảo nhanh, chọn sao 1–5 bằng nút bấm, tháng đi, muốn quay lại, đếm ký tự, thông báo gửi rõ ràng. |
| `frontend/src/components/forms/ContactForm.tsx` | Form “Hỏi thêm một câu” gửi tin nhắn liên hệ. |
| `frontend/src/features/home/HomePage.tsx` | Trang chủ: bìa tạp chí, dải thông tin nhanh, 6 điểm đến (tìm/lọc từ API), lịch trình 3 ngày, ẩm thực, checklist, bản đồ, mục góp ý + hỏi thêm, mục Nguồn, FAQ, footer viết cho người dùng thường. |
| `frontend/src/features/home/content.ts` / `types.ts` | Nội dung tĩnh của trang chủ (link điều hướng, checklist) và kiểu riêng. |
| `frontend/src/features/home/components/DestinationCard.tsx` | Thẻ từng điểm đến: ảnh thật + nguồn, đường từ Vinh, thời điểm đẹp, lưu ý, giá tham khảo, nút “Góp ý về điểm này” và “Xem trên bản đồ”. |
| `frontend/src/features/admin/pages/AdminPage.tsx` | Quản trị `/admin`: đăng nhập, thống kê góp ý/câu hỏi, bảng góp ý (tên điểm đến tiếng Việt, sao/tháng đi/quay lại) và bảng tin nhắn, xoá sau khi hỏi xác nhận. |
| `frontend/dist/` | Bản build production (gitignore — không commit); backend phục vụ thư mục này. |

### `backend/` — Máy chủ xử lý dữ liệu
| File | Công việc |
|---|---|
| `backend/server.js` | **File trung tâm duy nhất**: dữ liệu 6 điểm đến/6 món ăn/lịch trình kèm nguồn kiểm chứng (OSRM); SQLite qua `node:sqlite` với các bảng `bookings` (giữ tương thích cũ), `messages`, **`feedback`**; API công khai (health, destinations + tìm/lọc, foods, itineraries, regions, bookings cũ, messages, **feedback**); đăng nhập admin HMAC + chặn dò mật khẩu 5 lần/10 phút; validate đầu vào gồm chặn tháng 13 và lọc thẻ HTML khỏi ô nhập; header bảo mật, CORS; phục vụ `frontend/dist/` + SPA fallback cho `/admin`. |
| `backend/test.js` | Bộ test hồi quy tự động trên cổng 3107: **17/17 đạt** (health, dữ liệu có toạ độ + nguồn, lọc khu vực, chi tiết 200/404, đặt tour cũ hợp lệ/sai, ngày quá khứ bị chặn, admin 401/200, stats, rate-limit 429). |
| `backend/SECURITY.md` | Checklist bảo mật khi đưa lên internet: đổi `ADMIN_PASS`/`ADMIN_SECRET`, HTTPS, giới hạn `ALLOWED_ORIGIN`... |
| `backend/package.json` | Khai báo backend Node thuần, script `start`/`test`/`check`; cần Node >= 22. |
| `backend/nghean.db` | Database SQLite thật (không commit): đơn cũ, tin nhắn liên hệ, góp ý theo điểm đến. |
| `backend/README.md` | Ghi chú ngắn: cách chạy, biến môi trường, tóm tắt API. |

---

© 2026 NgheAnTravel. Mọi nội dung được biên tập để chia sẻ kinh nghiệm đi lại.
