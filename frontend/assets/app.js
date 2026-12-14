// NgheAnTravel frontend — gọi API backend (backend/server.js, cổng 3000)
const API_BASE = (location.port === '3000' ? '' : 'http://localhost:3000');
const api = (path) => API_BASE + path;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const fmt = (n) => n ? n.toLocaleString('vi-VN') + 'đ' : 'Miễn phí';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function showBackendBanner(show) {
  const b = $('#backend-banner');
  if (b) b.hidden = !show;
}

async function loadDestinations() {
  const q = $('#search')?.value.trim() || '';
  const region = $('#region')?.value || '';
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (region) params.set('region', region);
  const grid = $('#dest-grid');
  grid.innerHTML = '<p>Đang tải danh sách từ máy chủ…</p>';
  try {
    const r = await fetch(api('/api/destinations?' + params));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    showBackendBanner(false);
    const j = await r.json();
    if (!j.data?.length) { grid.innerHTML = '<p>Không có điểm đến nào khớp bộ lọc. Thử từ khóa khác nhé.</p>'; return; }
    const selectedId = $('#destination')?.value || '';
    grid.innerHTML = j.data.map((d, i) => `
      <article class="dest-item${d.id === selectedId ? ' is-selected' : ''}" data-dest="${esc(d.id)}">
        <div class="dest-thumb" aria-hidden="true">${d.icon}</div>
        <div>
          <p class="dest-meta">${String(i + 1).padStart(2, '0')} · ${esc(d.region)} · ${esc(d.category)} · ${esc(d.duration)}</p>
          <h3>${esc(d.name)}</h3>
          <p>${esc(d.description)}</p>
          <ul>${(d.highlights || []).map(h => `<li>${esc(h)}</li>`).join('')}</ul>
          ${d.routeFromVinh ? `<p><strong>Đường từ TP. Vinh:</strong> ~${esc(d.routeFromVinh.km)} km · lái khoảng ${esc(d.routeFromVinh.minutes)} phút <small>(${esc(d.routeBasis || 'OSRM/OpenStreetMap')})</small></p>` : ''}
          ${d.bestTime ? `<p><strong>Đi lúc nào đẹp:</strong> ${esc(d.bestTime)}</p>` : ''}
          ${d.caveat ? `<p class="dest-caveat"><strong>Lưu ý trước khi đi:</strong> ${esc(d.caveat)}</p>` : ''}
          <p class="dest-price"><strong>Giá tham khảo:</strong> ${esc(fmt(d.priceFrom))}${d.priceUpdatedAt ? ' <small>cập nhật ' + esc(d.priceUpdatedAt) + (d.priceNote ? ' — ' + esc(d.priceNote) : '') + '</small>' : ''}</p>
          <p><strong>Điểm biên tập:</strong> ${esc(d.rating)}/5 <small>(${esc(d.ratingBasis || 'điểm biên tập của NgheAnTravel')})</small></p>
          <button class="btn small" data-book="${esc(d.id)}">Đặt điểm đến này ↓</button>
          <button class="btn small ghost" data-map="${esc(d.id)}">Xem trên bản đồ</button>
        </div>
      </article>`).join('');
    $$('[data-map]').forEach(btn => btn.addEventListener('click', () => window.__focusOnMap && window.__focusOnMap(btn.dataset.map)));
    $$('[data-book]').forEach(btn => btn.addEventListener('click', () => {
      const sel = $('#destination');
      sel.value = btn.dataset.book;
      $$('.dest-item').forEach(a => a.classList.toggle('is-selected', a.dataset.dest === btn.dataset.book));
      hideReview();
      $('#booking').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#name')?.focus(), 450);
    }));
  } catch (e) {
    showBackendBanner(true);
    grid.innerHTML = '<p>Chưa tải được danh sách điểm đến vì máy chủ chưa chạy. Hãy vào thư mục <code>backend/</code> chạy <code>node server.js</code>, rồi tải lại trang.</p>';
  }
}

async function loadRegionsAndOptions() {
  try {
    const r = await fetch(api('/api/regions'));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    showBackendBanner(false);
    const j = await r.json();
    const sel = $('#region');
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    j.data.forEach(reg => { const o = document.createElement('option'); o.value = reg; o.textContent = reg; sel.appendChild(o); });
    const d = await (await fetch(api('/api/destinations'))).json();
    const destSel = $('#destination');
    destSel.innerHTML = '';
    d.data.forEach(x => { const o = document.createElement('option'); o.value = x.id; o.textContent = `${x.name} (${fmt(x.priceFrom)}${x.priceFrom ? ', ước lượng tối thiểu' : ''})`; destSel.appendChild(o); });
  } catch { showBackendBanner(true); }
}

function hideReview() {
  const box = $('#booking-review');
  if (box) box.hidden = true;
}

function reviewText(payload) {
  const destSel = $('#destination');
  const destName = destSel?.selectedOptions?.[0]?.textContent || payload.destinationId;
  return `${payload.name} — ${payload.email}${payload.phone ? ' — ' + payload.phone : ''} · ${destName} · đi ngày ${payload.date} · ${payload.guests} khách${payload.note ? ' · Ghi chú: ' + payload.note : ''}`;
}

// Gửi lần 1: chỉ hiện phần xem lại. Gửi lần 2 (nút đã đổi chữ): mới POST thật.
let reviewedHash = '';
async function submitBooking(e) {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.target));
  payload.guests = Number(payload.guests);
  const out = $('#booking-result');
  const box = $('#booking-review');
  const text = $('#booking-review-text');
  const hash = JSON.stringify(payload);

  if (reviewedHash !== hash) {
    reviewedHash = hash;
    if (box) box.hidden = false;
    if (text) text.textContent = reviewText(payload);
    out.textContent = 'Kiểm tra lại thông tin bên trên. Nếu đúng, bấm nút gửi lần nữa.';
    e.target.querySelector('button[type="submit"]').textContent = 'Xác nhận gửi phiếu đặt';
    return;
  }

  out.textContent = 'Đang gửi…';
  try {
    const r = await fetch(api('/api/bookings'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json();
    if (r.ok) {
      out.textContent = `${j.message} Mã đặt: ${j.booking.id}`;
      e.target.reset();
      reviewedHash = '';
      hideReview();
      showBackendBanner(false);
      e.target.querySelector('button[type="submit"]').textContent = 'Xem lại & gửi phiếu đặt';
      const d = $('#date'); if (d) d.min = new Date().toISOString().slice(0, 10);
      loadRegionsAndOptions();
    } else {
      out.textContent = (j.errors || [j.error || 'Gửi thất bại']).join(' • ');
    }
  } catch {
    showBackendBanner(true);
    out.textContent = 'Không kết nối được máy chủ. Hãy chạy backend ở thư mục backend/ rồi gửi lại.';
  }
}

async function submitContact(e) {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.target));
  const out = $('#contact-result');
  out.textContent = 'Đang gửi…';
  try {
    const r = await fetch(api('/api/messages'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json();
    out.textContent = r.ok ? j.message : (j.errors || [j.error || 'Gửi thất bại']).join(' • ');
    if (r.ok) { e.target.reset(); showBackendBanner(false); }
  } catch {
    showBackendBanner(true);
    out.textContent = 'Không kết nối được máy chủ. Hãy chạy backend ở thư mục backend/ rồi gửi lại.';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  $$('details')[0] && ($$('details')[0].open = true);
  $('#search')?.addEventListener('input', () => loadDestinations());
  $('#region')?.addEventListener('change', () => loadDestinations());
  $('#bookingForm')?.addEventListener('submit', submitBooking);
  $('#contactForm')?.addEventListener('submit', submitContact);
  $('#bookingForm')?.addEventListener('input', () => {
    reviewedHash = '';
    hideReview();
    const btn = $('#bookingForm').querySelector('button[type="submit"]');
    if (btn) btn.textContent = 'Xem lại & gửi phiếu đặt';
  });
  const d = $('#date'); if (d) d.min = new Date().toISOString().slice(0, 10);
  await loadRegionsAndOptions();
  loadDestinations();
});
