import { useEffect, useState } from 'react';
import HomePage from './features/home/HomePage';
import AdminPage from './features/admin/pages/AdminPage';

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const onPop = (): void => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (isAdminPath(path)) {
    return <AdminPage />;
  }
  return <HomePage />;
}
