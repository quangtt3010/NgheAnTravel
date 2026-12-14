import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ApiError,
  adminLogin,
  clearAdminToken,
  deleteAdminMessage,
  deleteBooking,
  fetchAdminBookings,
  fetchAdminMessages,
  fetchAdminStats,
  getAdminToken,
  setAdminToken,
  updateBookingStatus,
} from '../../../api/client';
import type { AdminStats, Booking, BookingStatus, ContactMessage } from '../../../types';
import { formatDateTime } from '../../../utils/format';

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  done: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export default function AdminPage() {
  const [token, setTokenState] = useState<string>(() => getAdminToken());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginResult, setLoginResult] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    clearAdminToken();
    setTokenState('');
    setStats(null);
    setBookings([]);
    setMessages([]);
    setPassword('');
  }, []);

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [s, b, m] = await Promise.all([fetchAdminStats(), fetchAdminBookings(), fetchAdminMessages()]);
      setStats(s);
      setBookings(b);
      setMessages(m);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setError(err instanceof ApiError ? err.errors.join(' • ') : 'Không tải được dữ liệu quản trị.');
    }
  }, [logout]);

  useEffect(() => {
    if (token) void loadAll();
  }, [token, loadAll]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginResult('Đang đăng nhập…');
    try {
      const res = await adminLogin(username.trim(), password);
      setAdminToken(res.token);
      setTokenState(res.token);
      setLoginResult('✅ Đăng nhập thành công');
      setPassword('');
    } catch (err) {
      setLoginResult(`❌ ${err instanceof ApiError ? err.errors.join(' • ') : 'Đăng nhập thất bại'}`);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleStatus = async (id: string, status: BookingStatus): Promise<void> => {
    try {
      await updateBookingStatus(id, status);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.errors.join(' • ') : 'Không cập nhật được trạng thái.');
    }
  };

  const handleDeleteBooking = async (id: string): Promise<void> => {
    if (!window.confirm('Xóa đơn này khỏi database?')) return;
    try {
      await deleteBooking(id);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.errors.join(' • ') : 'Không xóa được đơn.');
    }
  };

  const handleDeleteMessage = async (id: string): Promise<void> => {
    if (!window.confirm('Xóa tin nhắn này?')) return;
    try {
      await deleteAdminMessage(id);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.errors.join(' • ') : 'Không xóa được tin nhắn.');
    }
  };

  if (!token) {
    return (
      <div className="admin-login-card">
        <h2>🔐 Đăng nhập quản trị</h2>
        <p style={{ color: 'var(--muted)' }}>
          Mặc định demo: <code>admin</code> / <code>nghean123</code>
          <br />
          Đổi mật khẩu bằng biến môi trường <code>ADMIN_PASS</code> trước khi chạy.
        </p>
        <form onSubmit={handleLogin}>
          <label>
            Tài khoản
            <input required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </label>
          <label>
            Mật khẩu
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="admin-btn admin-btn-full" type="submit" disabled={loggingIn}>
            Đăng nhập
          </button>
          <p className="result" role="status">
            {loginResult}
          </p>
        </form>
        <p>
          <a href="/">← Về trang du lịch</a>
        </p>
      </div>
    );
  }

  return (
    <div className="admin-wrap">
      <div className="admin-top">
        <h1 style={{ fontSize: '1.7rem', margin: 0 }}>Quản trị NgheAnTravel</h1>
        <span>
          <a href="/">Trang du lịch</a> •{' '}
          <button className="admin-btn admin-btn-small" type="button" onClick={logout}>
            Đăng xuất
          </button>
        </span>
      </div>

      {error && (
        <p className="result" role="alert">
          {error}
        </p>
      )}

      <div className="admin-stat-row">
        <div className="admin-stat">
          <strong>{stats?.bookings ?? '…'}</strong>Tổng đơn đặt tour
        </div>
        <div className="admin-stat">
          <strong>{stats?.pending ?? '…'}</strong>Đơn chờ xác nhận
        </div>
        <div className="admin-stat">
          <strong>{stats?.messages ?? '…'}</strong>Tin nhắn liên hệ
        </div>
      </div>

      <h2>Đơn đặt tour</h2>
      <div className="admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Khách</th>
              <th>Điểm đến</th>
              <th>Ngày đi / số khách</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={5}>Chưa có đơn đặt tour nào.</td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id}>
                  <td>
                    <strong>{b.name}</strong>
                    <br />
                    {b.email}
                    {b.phone ? (
                      <>
                        <br />
                        SĐT: {b.phone}
                      </>
                    ) : null}
                    {b.note ? (
                      <>
                        <br />
                        <em>{b.note}</em>
                      </>
                    ) : null}
                    <br />
                    <small>{formatDateTime(b.createdAt)}</small>
                  </td>
                  <td>
                    {b.destinationId}
                    <br />
                    <small>Mã: {b.id}</small>
                  </td>
                  <td>
                    {b.date} • {b.guests} khách
                  </td>
                  <td>
                    <span className={`admin-badge b-${b.status}`}>{STATUS_LABEL[b.status] ?? b.status}</span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" onClick={() => void handleStatus(b.id, 'confirmed')}>
                        Xác nhận
                      </button>
                      <button type="button" onClick={() => void handleStatus(b.id, 'done')}>
                        Hoàn thành
                      </button>
                      <button type="button" onClick={() => void handleStatus(b.id, 'cancelled')}>
                        Hủy
                      </button>
                      <button type="button" onClick={() => void handleDeleteBooking(b.id)}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <h2 style={{ marginTop: 36 }}>Tin nhắn liên hệ</h2>
      <div className="admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Người gửi</th>
              <th>Nội dung</th>
              <th>Thời gian</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {messages.length === 0 ? (
              <tr>
                <td colSpan={4}>Chưa có tin nhắn nào.</td>
              </tr>
            ) : (
              messages.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name}</strong>
                    <br />
                    {m.email}
                  </td>
                  <td>{m.message}</td>
                  <td>{formatDateTime(m.createdAt)}</td>
                  <td>
                    <button type="button" onClick={() => void handleDeleteMessage(m.id)}>
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
