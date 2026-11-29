import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PageTransition from './components/PageTransition';
import HomePage from './pages/HomePage';
import GalleryPage from './pages/GalleryPage';

const MuseumPage = lazy(() => import('./pages/MuseumPage'));

export default function Router() {
  return (
    <BrowserRouter>
      <PageTransition>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/museum"
            element={
              <Suspense
                fallback={
                  <div className="loader-shell" data-ui-lock>
                    <div className="loader-card">
                      <span className="eyebrow">Syncing spatial shell</span>
                      <h2>Loading exhibition...</h2>
                    </div>
                  </div>
                }
              >
                <MuseumPage />
              </Suspense>
            }
          />
          <Route path="/gallery" element={<GalleryPage />} />
        </Routes>
      </PageTransition>
    </BrowserRouter>
  );
}
