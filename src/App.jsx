import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { PageLoader } from "./components/SkeletonLoader";

const HomePage = lazy(() => import("./pages/HomePage"));
const LicencePage = lazy(() => import("./pages/LicencePage"));
const PharmacistPage = lazy(() => import("./pages/PharmacistPage"));
const StockPage = lazy(() => import("./pages/StockPage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const QRPage = lazy(() => import("./pages/QRPage"));
const HospitalPricingPage = lazy(() => import("./pages/HospitalPricingPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="licence" element={<LicencePage />} />
          <Route path="pharmacist" element={<PharmacistPage />} />
          <Route path="stock" element={<StockPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="qr" element={<QRPage />} />
          <Route path="hospital-pricing" element={<HospitalPricingPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
