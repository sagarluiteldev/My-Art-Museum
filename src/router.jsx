import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GalleryProvider } from './context/GalleryContext';
import PageTransition from './components/PageTransition';
import ShopDrawers from './components/ShopDrawers';
import GalleryPage from './pages/GalleryPage';
import MuseumPage from './pages/MuseumPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ShopPrintsPage from './pages/ShopPrintsPage';

export default function Router() {
  return (
    <GalleryProvider>
      <BrowserRouter>
        <PageTransition>
          <Routes>
            <Route path="/" element={<MuseumPage />} />
            <Route path="/shop" element={<Navigate to="/shop/prints" replace />} />
            <Route path="/shop/prints" element={<ShopPrintsPage />} />
            <Route path="/shop/prints/:collectionSlug" element={<ShopPrintsPage />} />
            <Route
              path="/shop/prints/:collectionSlug/:productSlug"
              element={<ProductDetailPage />}
            />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/museum" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ShopDrawers />
        </PageTransition>
      </BrowserRouter>
    </GalleryProvider>
  );
}
