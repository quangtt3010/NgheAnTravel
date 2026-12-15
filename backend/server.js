// NgheAnTravel — BACKEND (1 file duy nhất, Node.js thuần, không cần cài thư viện)
// Chạy: node backend/server.js   |   Mặc định cổng 3000, đổi bằng biến PORT
// Đăng nhập admin: ADMIN_USER / ADMIN_PASS (mặc định admin / nghean123 — ĐỔI khi chạy thật)
// Database: SQLite qua node:sqlite (Node >= 22), file nghean.db cạnh file này.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'nghean.db');
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'nghean123';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'dev-secret-change-me';

// ---------- Dữ liệu ----------
const destinations = [
  { id: 'cua-lo', name: 'Bãi biển Cửa Lò', region: 'Đông', category: 'Biển', icon: '🏖️', rating: 4.6, duration: '1 ngày', priceFrom: 0, lat: 18.806, lng: 105.725, description: 'Bãi tắm dài, cát mịn, sóng vừa phải, rất hợp gia đình. Bình minh đẹp và yên tĩnh hơn buổi trưa.', highlights: ['Ngắm bình minh 5–7h', 'Tắm biển chiều 16–18h', 'Hải sản ven biển giá hợp lý'], tips: ['Tránh tắm khi biển động', 'Đặt phòng trước mùa hè (tháng 6–8)'] },
  { id: 'lan-chau', name: 'Đảo Lan Châu', region: 'Đông', category: 'Biển', icon: '🏝️', rating: 4.5, duration: 'Nửa ngày', priceFrom: 0, lat: 18.817, lng: 105.744, description: 'Đảo nhỏ ngay sát bờ Cửa Lò, nước trong, tầm nhìn ra cầu Cửa Hội và đường ven biển mới rất thoáng.', highlights: ['Chụp ảnh đá & biển', 'Ngắm hoàng hôn', 'Kết hợp Cửa Lò trong nửa ngày'], tips: ['Kiểm tra thủy triều', 'Không leo lên đá trơn lúc sóng lớn'] },
  { id: 'kim-lien', name: 'Làng Sen – Kim Liên', region: 'Trung tâm', category: 'Di tích', icon: '🏡', rating: 4.8, duration: '2–3 giờ', priceFrom: 0, lat: 18.693, lng: 105.545, description: 'Quê nội và quê ngoại Chủ tịch Hồ Chí Minh tại Nam Đàn. Không gian làng quê yên bình, nhiều tư liệu quý.', highlights: ['Nhà thờ Bác Hồ ở làng Sen', 'Khu di tích Kim Liên', 'Không gian làng quê Bắc Bộ'], tips: ['Mặc lịch sự', 'Đi nhẹ nhàng, giữ trật tự trong khu di tích'] },
  { id: 'pu-mat', name: 'Vườn quốc gia Pù Mát', region: 'Miền Tây', category: 'Rừng', icon: '🌲', rating: 4.7, duration: '2 ngày', priceFrom: 350000, lat: 18.98, lng: 104.72, description: 'Rừng nguyên sinh lớn ở miền Tây Nghệ An, đa dạng sinh học, thác nước và bản làng dân tộc Thái, Khơ Mú.', highlights: ['Trekking nhẹ có hướng dẫn', 'Tắm thác', 'Homestay bản làng'], tips: ['Cần hướng dẫn viên bản địa khi đi sâu', 'Mang giày bám đường tốt'] },
  { id: 'con-cuong', name: 'Con Cuông & sông Giăng', region: 'Miền Tây', category: 'Sông núi', icon: '🛶', rating: 4.6, duration: '1 ngày', priceFrom: 200000, lat: 19.03, lng: 104.85, description: 'Chèo thuyền trên sông Giăng, vào bản Nưa, cầu treo và không khí núi rừng mát rượi.', highlights: ['Thuyền nan sông Giăng', 'Cầu treo & bản Nưa', 'Cơm lam gà nướng'], tips: ['Chọn ngày nắng để nước trong', 'Mùa mưa nước lớn nên theo dõi dự báo'] },
  { id: 'quynh-luu', name: 'Quỳnh Lưu – Hoàng Mai', region: 'Bắc', category: 'Biển & di tích', icon: '🛕', rating: 4.4, duration: '1 ngày', priceFrom: 0, lat: 19.18, lng: 105.58, description: 'Đền Cờn, biển Quỳnh Bảng, làng nghề và ẩm thực ven biển phía Bắc tỉnh hướng về Thanh Hóa.', highlights: ['Đền Cờn linh thiêng', 'Biển Quỳnh Bảng hoang sơ', 'Hải sản tươi ngon'], tips: ['Xa trung tâm — nên đi 1 ngày riêng', 'Kết hợp chạy dọc đường ven biển'] },
];
// --- Kiểm chứng nội dung (chỉnh sửa 12/2026) ----------------------------------
// Khoảng cách/thời gian lái xe dưới đây đo bằng OSRM trên dữ liệu OpenStreetMap
// từ TP. Vinh (18.679, 105.681) tới toạ độ lat/lng của từng điểm. OSRM là nguồn
// định tuyến mở, không phải số đo khảo sát thực địa — trình duyệt vẫn tính lại
// tuyến thật khi người dùng bấm nút đường đi trên bản đồ.
// Giá tour mẫu (Pù Mát, Con Cuông) là mức tối thiểu do biên tập ước lượng cho
// dịch vụ có hướng dẫn/thuyền, CHƯA đối chiếu bảng giá niêm yết nên đánh dấu
// confidence 'low' và không được hiển thị như giá chính thức.
const ROUTE_FROM_VINH = {
  'cua-lo':    { km: 18,  minutes: 17 },
  'lan-chau':  { km: 17,  minutes: 17 },
  'kim-lien':  { km: 17,  minutes: 14 },
  'pu-mat':    { km: 152, minutes: 166 },
  'con-cuong': { km: 119, minutes: 107 },
  'quynh-luu': { km: 66,  minutes: 54 },
};
const DEST_FACTS = {
  'cua-lo':    { bestTime: 'Mùa hè tháng 4–8 nắng đẹp; tắm biển khoảng 5–7h và 16–18h để tránh nắng gắt giữa trưa', caveat: 'Đọc bảng cảnh báo sóng/cờ cấm tắm tại bãi; mùa bão (tháng 9–10) biển động mạnh, không xuống nước khi có cảnh báo' },
  'lan-chau':  { bestTime: 'Sáng sớm hoặc hoàng hôn; đi bộ từ bờ Cửa Lò khi thuỷ triều xuống', caveat: 'Đá quanh đảo trơn, sóng đánh bất ngờ lúc thuỷ triều lên — không leo xa và không đi khi trời tối' },
  'kim-lien':  { bestTime: 'Sáng sớm hoặc xế chiều để tránh nắng và đoàn khách đông', caveat: 'Đây là khu di tích tưởng niệm: ăn mặc lịch sự, nói chuyện nhỏ tiếng; giờ mở cửa và lệ phí (nếu có) thay đổi theo thông báo của Ban quản lý — xác nhận tại cổng trước khi đi' },
  'pu-mat':    { bestTime: 'Mùa khô tháng 9–11 và đầu mùa xuân ít mưa; mùa mưa (tháng 6–9) thác nhiều nước nhưng đường trơn, dễ sạt', caveat: 'Vườn quốc gia: khách lẻ không tự vào sâu trong rừng — đi theo tour có kiểm lâm/hướng dẫn viên của vườn, đăng ký trước ít nhất 1 ngày' },
  'con-cuong': { bestTime: 'Ngày nắng, nước sông trong (thường sau mùa mưa 1–2 ngày trời nắng liên tiếp)', caveat: 'Mùa mưa lũ nước sông Giăng dâng nhanh: không xuống thuyền khi nước đục chảy xiết; thuê thuyền nhớ hỏi áo phao và giá trọn gói trước khi lên' },
  'quynh-luu': { bestTime: 'Đền Cờn đi sáng sớm; biển Quỳnh Bảng hợp tắm lúc nắng nhẹ, tránh trưa hè', caveat: 'Đoạn ven biển phía bắc tỉnh ít dịch vụ hơn Cửa Lò — đổ xăng đầy bình ở thị trấn trước khi chạy dọc bờ biển' },
};
const SOURCES = [
  { label: 'Cổng thông tin điện tử tỉnh Nghệ An (nghean.gov.vn)', url: 'https://www.nghean.gov.vn/' },
  { label: 'Tổng cục Du lịch Quốc gia Việt Nam (vietnamtourism.gov.vn)', url: 'https://vietnamtourism.gov.vn/' },
  { label: 'OpenStreetMap & dịch vụ định tuyến OSRM (router.project-osrm.org)', url: 'https://router.project-osrm.org/' },
];
// Nguồn gốc điểm số & giá: ghi rõ để người đọc không hiểu nhầm là đánh giá của khách hàng.
const DATA_UPDATED_AT = '12/2026';
destinations.forEach(d => {
  d.ratingBasis = 'điểm biên tập NgheAnTravel, cập nhật ' + DATA_UPDATED_AT + ' — điểm này do NgheAnTravel tự chấm để xếp thứ tự ưu tiên, chưa phải đánh giá của khách';
  d.priceUpdatedAt = DATA_UPDATED_AT;
  d.priceNote = d.priceFrom
    ? 'Ước lượng tối thiểu của biên tập cho tour có hướng dẫn/thuyền — CHƯA phải bảng giá niêm yết; đơn vị tổ chức xác nhận lại trước khi đặt'
    : 'Không thu vé vào cửa tham quan tại thời điểm biên tập; ăn uống, thuyền, gửi xe… có thể tốn phí riêng';
  d.priceConfidence = d.priceFrom ? 'low' : 'medium';
  d.routeFromVinh = ROUTE_FROM_VINH[d.id] || null;
  d.routeBasis = 'OSRM/OpenStreetMap, đo 12/2026 từ TP. Vinh';
  const f = DEST_FACTS[d.id] || {};
  d.bestTime = f.bestTime || '';
  d.caveat = f.caveat || '';
  d.sources = SOURCES;
  d.verifiedAt = DATA_UPDATED_AT;
});
const foods = [
  { name: 'Cháo lươn Vinh', area: 'TP. Vinh', note: 'Món mở đầu ngày đi đường ở Vinh: lươn gỡ xương, nước dùng vàng nghệ, ăn kèm bánh mướt hoặc bánh mì giòn. Quán khách địa phương buổi sáng thường đáng thử hơn quán gắn biển “đặc sản cho khách du lịch”.', sourceNote: 'Đặc sản địa phương được ghi nhận rộng rãi; giá thay đổi theo quán — xem bảng giá niêm yết trước khi gọi.' },
  { name: 'Bánh mướt', area: 'TP. Vinh', note: 'Bánh bột mỏng cuốn nhân hành hoặc thịt, chấm nước mắm pha. Thường đi cặp với cháo lươn trong bữa sáng.', sourceNote: 'Ẩm thực địa phương; không có giá chuẩn toàn tỉnh.' },
  { name: 'Mía đường & kẹo lạc', area: 'Chợ Vinh, các làng nghề', note: 'Quà quê mang về được: nhẹ, để lâu, không sợ hỏng dọc đường như hải sản tươi sống.', sourceNote: 'Mua tại chợ/điểm bán địa phương; giá theo thời điểm.' },
  { name: 'Cơm lam – gà nướng', area: 'Con Cuông', note: 'Cơm nấu trong ống nứa ăn tại bản; kèm canh môn hoặc rau rừng theo mùa. Homestay thường tính sẵn trong suất ăn — hỏi rõ trước khi ăn.', sourceNote: 'Dịch vụ homestay bản Thái ở Con Cuông; giá do từng hộ niêm yết.' },
  { name: 'Hải sản Cửa Lò', area: 'Thị xã Cửa Lò', note: 'Ghẹ, mực, tôm, sò huyết. Chọn quán lâu năm gần bờ và tránh quán có bảng “giá khách du lịch”.', sourceNote: 'Giá hải sản biến động theo mùa vụ, thời tiết và giờ đánh bắt — luôn hỏi giá/ký trước khi chế biến.' },
  { name: 'Bún chả Vinh', area: 'TP. Vinh', note: 'Khác bún chả Hà Nội ở cách nêm và đồ kèm, vị đậm hơn. Hợp làm bữa sáng trước khi ra biển.', sourceNote: 'Ẩm thực địa phương.' },
];
const itineraries = [
  { day: 'Ngày 1', title: 'Vinh → Kim Liên → Cửa Lò', routeNote: 'Vinh → Kim Liên ~17 km (14 phút lái), Kim Liên → Cửa Lò ~35 km (OSRM/OpenStreetMap, đo 12/2026)', detail: 'Sáng đến Vinh, ăn cháo lươn rồi chạy lên Kim Liên, dành 2–3 giờ cho làng Sen. Chiều về Cửa Lò nhận phòng, tắm biển lúc 16h nắng đã dịu, hoàng hôn ở đảo Lan Châu. Tối ăn hải sản ven biển — hỏi giá trước khi gọi món.' },
  { day: 'Ngày 2', title: 'Cửa Lò/Vinh → Con Cuông → sông Giăng', routeNote: 'Vinh → Con Cuông ~119 km, khoảng 1h47 lái xe (OSRM/OpenStreetMap, đo 12/2026) — khởi hành sớm, không lái đêm', detail: 'Chèo thuyền nan trên sông Giăng, ghé bản Nưa, ăn cơm lam + gà nướng. Ngủ lại homestay ở Con Cuông thay vì cố quay về Vinh trong ngày khi trời tối.' },
  { day: 'Ngày 3', title: 'Tuỳ chọn: Pù Mát hoặc biển Quỳnh', routeNote: 'Vinh → Pù Mát ~152 km (gần 2h45); Vinh → Quỳnh Lưu ~66 km (54 phút) — đều là số đo OSRM, thời gian thực tế tuỳ tốc độ và đường đèo', detail: 'Thích rừng thì đặt tour Pù Mát có kiểm lâm/hướng dẫn viên của vườn, đăng ký trước. Thích biển yên tĩnh thì sang Quỳnh Lưu: đền Cờn, biển Quỳnh Bảng, rồi theo đường ven biển về Vinh.' },
];

// ---------- SQLite ----------
const db = new DatabaseSync(DB_FILE);
db.exec(`
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY, created_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
  name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT DEFAULT '', destination_id TEXT NOT NULL,
  date TEXT NOT NULL, guests INTEGER NOT NULL, note TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
  destination_id TEXT NOT NULL, rating INTEGER NOT NULL, travel_date TEXT DEFAULT '',
  would_return TEXT DEFAULT 'maybe', message TEXT NOT NULL
);`);
const uid = (p) => p + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
const rowBooking = (r) => r && ({ id: r.id, createdAt: r.created_at, status: r.status, name: r.name, email: r.email, phone: r.phone, destinationId: r.destination_id, date: r.date, guests: r.guests, note: r.note });
const rowMessage = (r) => r && ({ id: r.id, createdAt: r.created_at, name: r.name, email: r.email, message: r.message });
const rowFeedback = (r) => r && ({ id: r.id, createdAt: r.created_at, name: r.name, email: r.email, destinationId: r.destination_id, rating: r.rating, travelDate: r.travel_date, wouldReturn: r.would_return, message: r.message });
const store = {
  listBookings: () => db.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all().map(rowBooking),
  addBooking: (b) => {
    const rec = { id: uid('bk'), createdAt: new Date().toISOString(), status: 'pending', phone: '', note: '', ...b };
    db.prepare('INSERT INTO bookings (id,created_at,status,name,email,phone,destination_id,date,guests,note) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .run(rec.id, rec.createdAt, rec.status, rec.name, rec.email, rec.phone, rec.destinationId, rec.date, rec.guests, rec.note);
    return rec;
  },
  updateBookingStatus: (id, status) => { db.prepare('UPDATE bookings SET status=? WHERE id=?').run(status, id); return rowBooking(db.prepare('SELECT * FROM bookings WHERE id=?').get(id)); },
  deleteBooking: (id) => db.prepare('DELETE FROM bookings WHERE id=?').run(id).changes > 0,
  listMessages: () => db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all().map(rowMessage),
  addMessage: (m) => { const rec = { id: uid('ms'), createdAt: new Date().toISOString(), ...m }; db.prepare('INSERT INTO messages (id,created_at,name,email,message) VALUES (?,?,?,?,?)').run(rec.id, rec.createdAt, rec.name, rec.email, rec.message); return rec; },
  deleteMessage: (id) => db.prepare('DELETE FROM messages WHERE id=?').run(id).changes > 0,
  listFeedback: () => db.prepare('SELECT * FROM feedback ORDER BY created_at DESC').all().map(rowFeedback),
  addFeedback: (f) => { const rec = { id: uid('fb'), createdAt: new Date().toISOString(), ...f }; db.prepare('INSERT INTO feedback (id,created_at,name,email,destination_id,rating,travel_date,would_return,message) VALUES (?,?,?,?,?,?,?,?,?)').run(rec.id, rec.createdAt, rec.name, rec.email, rec.destinationId, rec.rating, rec.travelDate, rec.wouldReturn, rec.message); return rec; },
  deleteFeedback: (id) => db.prepare('DELETE FROM feedback WHERE id=?').run(id).changes > 0,
  stats: () => ({ bookings: db.prepare('SELECT COUNT(*) c FROM bookings').get().c, messages: db.prepare('SELECT COUNT(*) c FROM messages').get().c, feedback: db.prepare('SELECT COUNT(*) c FROM feedback').get().c, pending: db.prepare("SELECT COUNT(*) c FROM bookings WHERE status='pending'").get().c }),
};

// ---------- Auth admin (token HMAC, sống 8 giờ) ----------
const sign = (payload) => crypto.createHmac('sha256', ADMIN_SECRET).update(payload).digest('base64url');
function login(username, password) {
  const okPass = password && password.length === ADMIN_PASS.length && crypto.timingSafeEqual(Buffer.from(password), Buffer.from(ADMIN_PASS));
  if (username !== ADMIN_USER || !okPass) return null;
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + 8 * 60 * 60 * 1000 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}
function verify(token) {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = sign(payload);
  if (!sig || sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try { const d = JSON.parse(Buffer.from(payload, 'base64url').toString()); return d.u === ADMIN_USER && d.exp > Date.now(); } catch { return false; }
}
function requireAdmin(req, res, sendJson) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : (req.headers['x-admin-token'] || '');
  if (!verify(token)) { sendJson(res, 401, { error: 'Chưa đăng nhập admin hoặc token hết hạn' }); return false; }
  return true;
}

// ---------- HTTP helpers ----------
function sendJson(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); } });
  });
}
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const isFutureOrToday = (s) => isDate(s) && s >= new Date().toISOString().slice(0, 10);
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const stripTags = (v) => String(v ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const isMonth = (s) => /^\d{4}-(0[1-9]|1[0-2])$/.test(s || '');
const loginAttempts = new Map(); // ip -> {fails, firstAt} (bộ nhớ tiến trình, đủ cho demo)

// ---------- API ----------
async function handleApi(req, res, url) {
  const p = url.pathname;
  if (p === '/api/health') return sendJson(res, 200, { ok: true, service: 'NgheAnTravel backend', time: new Date().toISOString() });

  if (p === '/api/destinations' && req.method === 'GET') {
    const q = (url.searchParams.get('q') || '').toLowerCase();
    const region = url.searchParams.get('region');
    let list = destinations;
    if (q) list = list.filter(d => (d.name + d.description + d.category).toLowerCase().includes(q));
    if (region) list = list.filter(d => d.region === region);
    return sendJson(res, 200, { count: list.length, data: list });
  }
  const md = p.match(/^\/api\/destinations\/([^/]+)$/);
  if (md && req.method === 'GET') {
    const d = destinations.find(x => x.id === md[1]);
    return d ? sendJson(res, 200, d) : sendJson(res, 404, { error: 'Không tìm thấy điểm đến' });
  }
  if (p === '/api/foods') return sendJson(res, 200, { data: foods });
  if (p === '/api/itineraries') return sendJson(res, 200, { data: itineraries });
  if (p === '/api/regions') return sendJson(res, 200, { data: [...new Set(destinations.map(d => d.region))] });

  if (p === '/api/admin/login' && req.method === 'POST') {
    // Chặn dò mật khẩu: tối đa 5 lần sai / 10 phút / mỗi IP, đúng thì xoá bộ đếm.
    const ip = (req.socket && req.socket.remoteAddress) || 'unknown';
    const now = Date.now();
    const rec = loginAttempts.get(ip) || { fails: 0, firstAt: now };
    if (now - rec.firstAt > 10 * 60 * 1000) { rec.fails = 0; rec.firstAt = now; }
    if (rec.fails >= 5) {
      const retryAfterSec = Math.ceil((rec.firstAt + 10 * 60 * 1000 - now) / 1000);
      return sendJson(res, 429, { error: 'Đăng nhập sai quá nhiều lần. Thử lại sau ' + Math.ceil(retryAfterSec / 60) + ' phút.', retryAfterSec });
    }
    if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASS) {
      return sendJson(res, 503, { error: 'Máy chủ chưa cấu hình ADMIN_PASS — không cho đăng nhập bằng mật khẩu mặc định khi chạy production.' });
    }
    const { username, password } = await readBody(req);
    const token = login(String(username || '').trim(), String(password || ''));
    if (!token) { rec.fails += 1; loginAttempts.set(ip, rec); return sendJson(res, 401, { error: 'Sai tài khoản hoặc mật khẩu' }); }
    loginAttempts.delete(ip);
    return sendJson(res, 200, { ok: true, token });
  }
  if (p.startsWith('/api/admin/')) {
    if (!requireAdmin(req, res, sendJson)) return;
    if (p === '/api/admin/stats') return sendJson(res, 200, store.stats());
    if (p === '/api/admin/bookings') return sendJson(res, 200, { data: store.listBookings() });
    if (p === '/api/admin/messages') return sendJson(res, 200, { data: store.listMessages() });
    if (p === '/api/admin/feedback') return sendJson(res, 200, { data: store.listFeedback() });
    const mb = p.match(/^\/api\/admin\/bookings\/([^/]+)$/);
    if (mb && req.method === 'PATCH') {
      const { status } = await readBody(req);
      if (!['pending', 'confirmed', 'done', 'cancelled'].includes(status)) return sendJson(res, 400, { error: 'Trạng thái không hợp lệ' });
      const updated = store.updateBookingStatus(mb[1], status);
      return updated ? sendJson(res, 200, updated) : sendJson(res, 404, { error: 'Không tìm thấy đơn' });
    }
    if (mb && req.method === 'DELETE') return store.deleteBooking(mb[1]) ? sendJson(res, 200, { ok: true }) : sendJson(res, 404, { error: 'Không tìm thấy đơn' });
    const mm = p.match(/^\/api\/admin\/messages\/([^/]+)$/);
    if (mm && req.method === 'DELETE') return store.deleteMessage(mm[1]) ? sendJson(res, 200, { ok: true }) : sendJson(res, 404, { error: 'Không tìm thấy tin nhắn' });
    const mf = p.match(/^\/api\/admin\/feedback\/([^/]+)$/);
    if (mf && req.method === 'DELETE') return store.deleteFeedback(mf[1]) ? sendJson(res, 200, { ok: true }) : sendJson(res, 404, { error: 'Không tìm thấy góp ý' });
    return sendJson(res, 404, { error: 'API admin không tồn tại' });
  }

  if (p === '/api/bookings' && req.method === 'POST') {
    const b = await readBody(req);
    const errors = [];
    const name = stripTags(clean(b.name, 100)), email = clean(b.email, 200), phone = clean(b.phone, 20), note = stripTags(clean(b.note, 500));
    if (name.length < 2) errors.push('Tên không hợp lệ');
    if (!isEmail(email)) errors.push('Email không hợp lệ');
    if (phone && !/^[0-9+\s.()-]{6,20}$/.test(phone)) errors.push('Số điện thoại không hợp lệ');
    if (!isDate(b.date)) errors.push('Ngày đi phải đúng định dạng YYYY-MM-DD');
    else if (!isFutureOrToday(b.date)) errors.push('Ngày đi không được ở quá khứ');
    if (!destinations.some(d => d.id === b.destinationId)) errors.push('Điểm đến không tồn tại');
    const guests = Number(b.guests);
    if (!Number.isInteger(guests) || guests < 1 || guests > 50) errors.push('Số khách phải từ 1 đến 50');
    if (errors.length) return sendJson(res, 400, { error: 'Dữ liệu không hợp lệ', errors });
    const saved = store.addBooking({ name, email, phone, destinationId: b.destinationId, date: b.date, guests, note });
    return sendJson(res, 201, { ok: true, message: 'Đặt tour thành công, chúng tôi sẽ liên hệ xác nhận.', booking: saved });
  }

  if (p === '/api/messages' && req.method === 'POST') {
    const m = await readBody(req);
    const errors = [];
    const mName = stripTags(clean(m.name, 100)), mEmail = clean(m.email, 200), mText = stripTags(clean(m.message, 2000));
    if (mName.length < 2) errors.push('Tên không hợp lệ');
    if (!isEmail(mEmail)) errors.push('Email không hợp lệ');
    if (mText.length < 5) errors.push('Nội dung tối thiểu 5 ký tự');
    if (errors.length) return sendJson(res, 400, { error: 'Dữ liệu không hợp lệ', errors });
    const saved = store.addMessage({ name: mName, email: mEmail, message: mText });
    return sendJson(res, 201, { ok: true, message: 'Đã gửi liên hệ.', contact: saved });
  }

  if (p === '/api/feedback' && req.method === 'POST') {
    const f = await readBody(req);
    const errors = [];
    const fbName = stripTags(clean(f.name, 100)), fbEmail = clean(f.email, 200), fbText = stripTags(clean(f.message, 2000));
    const fbTravelDate = clean(f.travelDate, 10);
    if (fbName.length < 2) errors.push('Tên không hợp lệ');
    if (!isEmail(fbEmail)) errors.push('Email không hợp lệ');
    if (!destinations.some(d => d.id === f.destinationId)) errors.push('Điểm đến không tồn tại');
    const fbRating = Number(f.rating);
    if (!Number.isInteger(fbRating) || fbRating < 1 || fbRating > 5) errors.push('Điểm trải nghiệm phải từ 1 đến 5 sao');
    if (fbTravelDate && !isMonth(fbTravelDate)) errors.push('Thời gian đi phải đúng định dạng YYYY-MM (tháng từ 01 đến 12)');
    if (!['yes', 'maybe', 'no'].includes(f.wouldReturn)) errors.push('Mức độ muốn quay lại không hợp lệ');
    if (fbText.length < 10) errors.push('Góp ý tối thiểu 10 ký tự để biên tập dễ đối chiếu');
    if (errors.length) return sendJson(res, 400, { error: 'Dữ liệu không hợp lệ', errors });
    const saved = store.addFeedback({ name: fbName, email: fbEmail, destinationId: f.destinationId, rating: fbRating, travelDate: fbTravelDate, wouldReturn: f.wouldReturn, message: fbText });
    return sendJson(res, 201, { ok: true, message: 'Đã gửi góp ý. Cảm ơn bạn đã chia sẻ trải nghiệm thật — biên tập sẽ đối chiếu và bổ sung vào sổ tay.', contact: saved });
  }

  return sendJson(res, 404, { error: 'API không tồn tại', path: p });
}

// ---------- Phục vụ frontend build (Vite dist) + SPA fallback ----------
const FRONTEND_DIST = process.env.FRONTEND_DIST || path.join(__dirname, '..', 'frontend', 'dist');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};
function serveFile(res, file) {
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
  });
  fs.createReadStream(file).pipe(res);
}
function serveFrontend(req, res, pathname) {
  const root = path.resolve(FRONTEND_DIST);
  const decoded = (() => { try { return decodeURIComponent(pathname); } catch { return pathname; } })();
  const rel = decoded.replace(/^\/+/, '');
  let target = path.join(root, rel);
  if (!target.startsWith(root + path.sep) && target !== root) return false;
  try {
    const st = fs.statSync(target);
    if (st.isFile()) { serveFile(res, target); return true; }
  } catch {}
  const index = path.join(root, 'index.html');
  if (fs.existsSync(index)) { serveFile(res, index); return true; }
  return false;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});
  try {
    if (url.pathname.startsWith('/api/')) await handleApi(req, res, url);
    else if (url.pathname === '/health' || url.pathname === '/api/health') return sendJson(res, 200, { ok: true, service: 'NgheAnTravel backend', time: new Date().toISOString() });
    else if (req.method === 'GET' && serveFrontend(req, res, url.pathname)) return;
    else if (url.pathname === '/') return sendJson(res, 200, { service: 'NgheAnTravel backend', hint: 'Chua co ban build frontend. Chay: cd frontend && npm run build (hoac npm run dev cho moi truong phat trien).', endpoints: ['/api/health', '/api/destinations', '/api/foods', '/api/itineraries', '/api/regions', '/api/bookings', '/api/messages', '/api/admin/login'] });
    else sendJson(res, 404, { error: 'Khong tim thay tai nguyen', path: url.pathname });
  } catch (e) { console.error(e); sendJson(res, 500, { error: 'Loi may chu noi bo' }); }
});

server.listen(PORT, () => {
  console.log(`✅ NgheAnTravel BACKEND chạy tại http://localhost:${PORT}`);
  console.log(`   API: http://localhost:${PORT}/api/destinations`);
  if (!process.env.ADMIN_PASS) console.log('   ⚠️ Đang dùng mật khẩu admin MẶC ĐỊNH (chỉ cho demo local). Đặt ADMIN_PASS & ADMIN_SECRET trước khi chạy thật.');
  else console.log('   Admin login: theo ADMIN_USER/ADMIN_PASS đã cấu hình.');
});
