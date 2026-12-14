const API_BASE = (location.port === '3000' ? '' : 'http://localhost:3000');
// Trang quản trị ProjectNgheAn — đăng nhập + xem/xóa đơn & tin nhắn (token lưu ở localStorage)
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const token = () => localStorage.getItem('nghean_admin_token') || '';
const authHeaders = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() });

async function api(path, opts = {}) {
  const r = await fetch(API_BASE + path, { ...opts, headers: { ...authHeaders(), ...(opts.headers || {}) } });
  if (r.status === 401) { logout(); throw new Error('Hết phiên đăng nhập'); }
  return r;
}

function showAdmin() { $('#login-view').classList.add('hidden'); $('#admin-view').classList.remove('hidden'); loadAll(); }
function logout() { localStorage.removeItem('nghean_admin_token'); location.reload(); }

async function loadAll() {
  try {
    const st = await (await api('/api/admin/stats')).json();
    $('#s-bookings').textContent = st.bookings;
    $('#s-pending').textContent = st.pending;
    $('#s-messages').textContent = st.messages;
  } catch {}
  await renderBookings();
  await renderMessages();
}

async function renderBookings() {
  const body = $('#bookings-body');
  try {
    const j = await (await api('/api/admin/bookings')).json();
    body.innerHTML = j.data.length ? j.data.map(b => `
      <tr>
        <td><strong>${esc(b.name)}</strong><br>${esc(b.email)}${b.phone ? '<br>SĐT: ' + esc(b.phone) : ''}${b.note ? '<br><em>' + esc(b.note) + '</em>' : ''}<br><small>${esc(b.createdAt)}</small></td>
        <td>${esc(b.destinationId)}<br><small>Mã: ${esc(b.id)}</small></td>
        <td>${esc(b.date)} • ${b.guests} khách</td>
        <td><span class="badge b-${esc(b.status)}">${esc(b.status)}</span></td>
        <td><div class="row-actions">
          <button data-act="confirmed" data-id="${b.id}">Xác nhận</button>
          <button data-act="done" data-id="${b.id}">Hoàn thành</button>
          <button data-act="cancelled" data-id="${b.id}">Hủy</button>
          <button data-act="del" data-id="${b.id}">Xóa</button>
        </div></td>
      </tr>`).join('') : '<tr><td colspan="5">Chưa có đơn đặt tour nào.</td></tr>';
    body.querySelectorAll('button').forEach(btn => btn.addEventListener('click', async () => {
      const { act, id } = btn.dataset;
      if (act === 'del' && !confirm('Xóa đơn này khỏi database?')) return;
      await api('/api/admin/bookings/' + id, act === 'del'
        ? { method: 'DELETE' }
        : { method: 'PATCH', body: JSON.stringify({ status: act }) });
      loadAll();
    }));
  } catch (e) { body.innerHTML = `<tr><td colspan="5">${esc(e.message)}</td></tr>`; }
}

async function renderMessages() {
  const body = $('#messages-body');
  try {
    const j = await (await api('/api/admin/messages')).json();
    body.innerHTML = j.data.length ? j.data.map(m => `
      <tr>
        <td><strong>${esc(m.name)}</strong><br>${esc(m.email)}</td>
        <td>${esc(m.message)}</td>
        <td>${esc(m.createdAt)}</td>
        <td><button data-del="${m.id}">Xóa</button></td>
      </tr>`).join('') : '<tr><td colspan="4">Chưa có tin nhắn nào.</td></tr>';
    body.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', async () => {
      if (!confirm('Xóa tin nhắn này?')) return;
      await api('/api/admin/messages/' + btn.dataset.del, { method: 'DELETE' });
      loadAll();
    }));
  } catch (e) { body.innerHTML = `<tr><td colspan="4">${esc(e.message)}</td></tr>`; }
}

$('#loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const out = $('#login-result');
  out.textContent = 'Đang đăng nhập…';
  const r = await fetch(API_BASE + '/api/admin/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: $('#u').value.trim(), password: $('#pw').value }),
  });
  const j = await r.json();
  if (r.ok && j.token) { localStorage.setItem('nghean_admin_token', j.token); out.textContent = '✅ Đăng nhập thành công'; showAdmin(); }
  else out.textContent = '❌ ' + (j.error || 'Đăng nhập thất bại');
});
$('#logout')?.addEventListener('click', logout);

if (token()) showAdmin();
