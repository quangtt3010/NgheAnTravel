// Test hồi quy API NgheAnTravel — tự bật backend trên cổng riêng rồi tắt khi xong.
// Chạy: node backend/test.js
const { spawn } = require('child_process');
const path = require('path');

const PORT = 3107;
const BASE = `http://127.0.0.1:${PORT}`;
let passed = 0, failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; console.log('  PASS', name); }
  else { failed++; console.log('  FAIL', name, extra); }
}
const j = async (res) => { const t = await res.text(); try { return JSON.parse(t); } catch { return t; } };
const wait = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT), ADMIN_PASS: 'test-pass-123' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', d => log += d);
  child.stderr.on('data', d => log += d);
  try {
    for (let i = 0; i < 30; i++) {
      try { const r = await fetch(BASE + '/api/health'); if (r.ok) break; } catch {}
      await wait(300);
    }

    const health = await j(await fetch(BASE + '/api/health'));
    check('health ok', health.ok === true);

    const all = await j(await fetch(BASE + '/api/destinations'));
    check('destinations count = 6', all.count === 6, JSON.stringify(all.count));
    check('every destination has lat/lng + price/rating source',
      all.data.every(d => typeof d.lat === 'number' && typeof d.lng === 'number' && d.priceUpdatedAt && d.ratingBasis && d.priceNote));
    check('every destination has sourced route + bestTime + caveat + sources',
      all.data.every(d => d.routeFromVinh && typeof d.routeFromVinh.km === 'number' && d.routeBasis && d.bestTime && d.caveat && Array.isArray(d.sources) && d.sources.length >= 2 && d.verifiedAt));
    const cuaLo = all.data.find(d => d.id === 'cua-lo');
    check('Cua Lo route 18km/17min (OSRM 12/2026)', cuaLo.routeFromVinh.km === 18 && cuaLo.routeFromVinh.minutes === 17);
    const puMat = all.data.find(d => d.id === 'pu-mat');
    check('Pu Mat price marked low-confidence estimate', puMat.priceFrom > 0 && puMat.priceConfidence === 'low');

    const east = await j(await fetch(BASE + '/api/destinations?region=' + encodeURIComponent('Đông')));
    check('filter region Đông = 2', east.count === 2, JSON.stringify(east.count));

    const detail = await fetch(BASE + '/api/destinations/pu-mat');
    check('detail pu-mat 200', detail.status === 200 && (await j(detail)).id === 'pu-mat');
    check('detail unknown 404', (await fetch(BASE + '/api/destinations/nope')).status === 404);

    const future = new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10);
    const okPost = await fetch(BASE + '/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: ' Tester ', email: 't@example.com', destinationId: 'cua-lo', date: future, guests: 2, note: 'test' }) });
    const okJson = await j(okPost);
    check('valid booking 201', okPost.status === 201 && !!okJson.booking?.id, JSON.stringify(okJson).slice(0, 160));
    check('booking trims name', okJson.booking?.name === 'Tester');

    const badPost = await fetch(BASE + '/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'A', email: 'bad', date: '2020-01-01', destinationId: 'nope', guests: 0 }) });
    const badJson = await j(badPost);
    check('invalid booking 400 + past date rejected', badPost.status === 400 && (badJson.errors || []).some(e => String(e).includes('quá khứ')), JSON.stringify(badJson));

    check('admin stats without token 401', (await fetch(BASE + '/api/admin/stats')).status === 401);
    const wrong = await fetch(BASE + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'wrong' }) });
    check('admin wrong password 401', wrong.status === 401);
    const right = await fetch(BASE + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'test-pass-123' }) });
    const rightJson = await j(right);
    check('admin right password 200 + token', right.status === 200 && !!rightJson.token);
    const H = { Authorization: 'Bearer ' + rightJson.token };
    const stats = await j(await fetch(BASE + '/api/admin/stats', { headers: H }));
    check('admin stats with token', typeof stats.bookings === 'number');

    // Rate limit: 5 lần sai liên tiếp từ cùng 1 IP -> lần thứ 6 phải 429
    let lastStatus = 0;
    for (let i = 0; i < 6; i++) {
      lastStatus = (await fetch(BASE + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'sai-lon-' + i }) })).status;
    }
    check('rate limit after 5 fails -> 429', lastStatus === 429, 'last=' + lastStatus);
  } catch (e) {
    failed++; console.log('  FAIL exception:', e.message);
  } finally {
    child.kill();
    console.log(`\nKết quả: ${passed} đạt, ${failed} lỗi`);
    if (failed) console.log('Server log:', log.slice(-800));
    process.exit(failed ? 1 : 0);
  }
})();
