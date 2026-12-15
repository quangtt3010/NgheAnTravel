import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ApiError,
  adminLogin,
  clearAdminToken,
  deleteAdminFeedback,
  deleteAdminMessage,
  fetchAdminFeedback,
  fetchAdminMessages,
  fetchAdminStats,
  getAdminToken,
  setAdminToken,
} from '../../../api/client';
import type { AdminStats, ContactMessage } from '../../../types';
import { formatDateTime } from '../../../utils/format';

const WOULD_RETURN_LABEL: Record<string, string> = {
  yes: 'Muốn quay lại',
  maybe: 'Có thể quay lại',
  no: 'Không quay lại',
};

const DESTINATION_LABEL: Record<string, string> = {
  'cua-lo': 'Bãi biển Cửa Lò',
  'lan-chau': 'Đảo Lan Châu',
  'kim-lien': 'Làng Sen – Kim Liên',
  'pu-mat': 'Vườn quốc gia Pù Mát',
  'con-cuong': 'Con Cuông & sông Giăng',
  'quynh-luu': 'Quỳnh Lưu – Hoàng Mai',
};

function destinationLabel(id?: string): string {
  if (!id) return '—';
  return DESTINATION_LABEL[id] ?? id;
}

export default function AdminPage() {
  const [token, setTokenState] = useState<string>(() => getAdminToken());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginResult, setLoginResult] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [feedback, setFeedback] = useState<ContactMessage[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    clearAdminToken();
    setTokenState('');
    setStats(null);
    setFeedback([]);
    setMessages([]);
    setPassword('');
  }, []);

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [s, fb, m] = await Promise.all([fetchAdminStats(), fetchAdminFeedback(), fetchAdminMessages()]);
      setStats(s);
      setFeedback(fb);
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

  const handleDeleteFeedback = async (id: string): Promise<void> => {
    if (!window.confirm('Xóa góp ý này khỏi database?')) return;
    try {
      await deleteAdminFeedback(id);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.errors.join(' • ') : 'Không xóa được góp ý.');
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
          <strong>{stats?.feedback ?? '…'}</strong>Góp ý về điểm đến
        </div>
        <div className="admin-stat">
          <strong>{stats?.messages ?? '…'}</strong>Câu hỏi của độc giả
        </div>
      </div>

      <h2>Góp ý về khu du lịch</h2>
      <div className="admin-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Người góp ý</th>
              <th>Điểm đến</th>
              <th>Trải nghiệm</th>
              <th>Nội dung góp ý</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {feedback.length === 0 ? (
              <tr>
                <td colSpan={5}>Chưa có góp ý nào.</td>
              </tr>
            ) : (
              feedback.map((f) => (
                <tr key={f.id}>
                  <td>
                    <strong>{f.name}</strong>
                    <br />
                    {f.email}
                    <br />
                    <small>{formatDateTime(f.createdAt)}</small>
                  </td>
                  <td>
                    <strong>{destinationLabel(f.destinationId)}</strong>
                  </td>
                  <td>
                    {f.rating ? f.rating + ' sao' : ''}
                    {f.travelDate ? (
                      <>
                        <br />
                        Đi tháng {f.travelDate}
                      </>
                    ) : null}
                    {f.wouldReturn ? (
                      <>
                        <br />
                        {WOULD_RETURN_LABEL[f.wouldReturn] ?? f.wouldReturn}
                      </>
                    ) : null}
                  </td>
                  <td>{f.message}</td>
                  <td>
                    <button type="button" onClick={() => void handleDeleteFeedback(f.id)}>
                      Xóa
                    </button>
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
