import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PageTransition from './components/PageTransition';
import HomePage from './pages/HomePage';
import GalleryPage from './pages/GalleryPage';

export default function Router() {
  return (
    <BrowserRouter>
      <PageTransition>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
        </Routes>
      </PageTransition>
    </BrowserRouter>
  );
}
