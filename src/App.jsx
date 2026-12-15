import React from 'react';
import NewsPortal from './pages/NewsPortal';
import AdminPortal from './pages/AdminPortal';

export default function App() {
  const isAdminDomain =
    typeof window !== 'undefined' &&
    (window.location.hostname.startsWith('admin.') ||
      window.location.pathname.startsWith('/admin'));

  return isAdminDomain ? <AdminPortal /> : <NewsPortal />;
}
