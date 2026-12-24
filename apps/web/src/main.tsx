import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { ComponentGallery } from './components/ComponentGallery';
import { AdminApp } from './features/admin/AdminApp';
import { AuthPage } from './features/auth/AuthScreens';
import { DashboardRoute } from './features/dashboard/Dashboards';
import {
  HomeRoute,
  MarketplaceHeader,
  PropertyRoute,
  PurposeRoute,
  SearchRoute,
} from './features/marketplace/Marketplace';
import './styles.css';
import './features/admin/admin.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <MarketplaceHeader />
              <HomeRoute />
            </>
          }
        />
        <Route
          path="/search"
          element={
            <>
              <MarketplaceHeader />
              <SearchRoute />
            </>
          }
        />
        <Route path="/buy" element={<PurposeRoute purpose="buy" />} />
        <Route path="/rent" element={<PurposeRoute purpose="rent" />} />
        <Route
          path="/properties/:id"
          element={
            <>
              <MarketplaceHeader />
              <PropertyRoute />
            </>
          }
        />
        <Route
          path="/sell"
          element={<Navigate to="/auth/register" replace />}
        />
        <Route path="/auth/login" element={<AuthPage screen="login" />} />
        <Route path="/auth/verify" element={<AuthPage screen="verify" />} />
        <Route path="/auth/email" element={<AuthPage screen="email" />} />
        <Route path="/auth/forgot" element={<AuthPage screen="forgot" />} />
        <Route path="/auth/sent" element={<AuthPage screen="sent" />} />
        <Route path="/auth/register" element={<AuthPage screen="register" />} />
        <Route path="/auth/role" element={<AuthPage screen="role" />} />
        <Route path="/dashboard/:role" element={<DashboardRoute />} />
        <Route path="/dashboard/:role/:page" element={<DashboardRoute />} />
        <Route path="/dashboard/:role/:page/:id" element={<DashboardRoute />} />
        <Route path="/admin/*" element={<AdminApp />} />
        {import.meta.env.DEV && (
          <Route path="/__dev/components" element={<ComponentGallery />} />
        )}
        <Route
          path="*"
          element={
            <main style={{ padding: 32 }}>
              <h1>Page not found</h1>
              <Link to="/">Go home</Link>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
