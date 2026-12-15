import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import AdminPortal from './pages/AdminPortal.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminPortal />
  </StrictMode>
);
