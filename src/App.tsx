import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { ToastProvider } from './components/ui/Toast';
import { PortfolioPage } from './pages/PortfolioPage';
const AdminPage = lazy(() => import('./pages/AdminPage').then(module => ({ default: module.AdminPage })));
const ProjectDetailsPage = lazy(() => import('./pages/ProjectDetailsPage').then(module => ({ default: module.ProjectDetailsPage })));
import { NotFoundPage } from './pages/NotFoundPage';
import { usePortfolioStore } from './store/portfolioStore';
import './index.css';

function RouteLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080b14] text-gray-400" role="status" aria-live="polite">
      <span className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
      <span className="sr-only">Loading page</span>
    </div>
  );
}

function App() {
  useEffect(() => {
    usePortfolioStore.getState().initFirebase();
  }, []);

  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/project/:id" element={<Suspense fallback={<RouteLoading />}><ProjectDetailsPage /></Suspense>} />
          <Route path="/admin" element={<Suspense fallback={<RouteLoading />}><AdminPage /></Suspense>} />
          <Route path="/admin/*" element={<Suspense fallback={<RouteLoading />}><AdminPage /></Suspense>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
