import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ComponentGallery } from './components/ComponentGallery';
import { Header } from './components/ui';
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
