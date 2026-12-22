import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ComponentGallery } from './components/ComponentGallery';
import { Header } from './components/ui';
import { AuthPage } from './features/auth/AuthScreens';
import { DashboardRoute } from './features/dashboard/Dashboards';
import './styles.css';

function Home() {
  return (
    <>
      <Header />
      <main style={{ maxWidth: 1000, margin: '72px auto', padding: 24 }}>
        <span className="eyebrow">SAMPLE DATA</span>
        <h1 style={{ color: '#102A56', fontSize: 32 }}>
          GoBroker frontend foundation
        </h1>
        <p style={{ color: '#667085' }}>
          Reusable interface components and mock services are ready.
        </p>
        {import.meta.env.DEV && (
          <Link className="gb-button gb-button--primary" to="/__dev/components">
            Open component gallery
          </Link>
        )}
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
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
