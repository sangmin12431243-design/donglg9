import { Link, Route, Routes, Navigate } from "react-router-dom";
import CustomersPage from "./pages/CustomersPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import ProductLineSettingsPage from "./pages/ProductLineSettingsPage.jsx";
import UniqueValuesHub from "./pages/UniqueValuesHub.jsx";
import UniqueValuesPage from "./pages/UniqueValuesPage.jsx";
import CustomerDetailPage from "./pages/CustomerDetailPage.jsx";

export default function App() {
  const nav = {
    display: "flex",
    gap: 8,
    padding: 12,
    borderBottom: "1px solid #eee",
    marginBottom: 12,
  };
  return (
    <div>
      <nav style={nav}>
        <Link to="/customers">고객</Link>
        <Link to="/products">상품</Link>
        <Link to="/settings/product-lines">설정(제품군)</Link>
        <Link to="/unique">중복 없는 목록</Link>
      </nav>

      <Routes>
        {/* 루트는 고객 페이지로 */}
        <Route path="/" element={<Navigate to="/customers" replace />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />
        <Route path="/products" element={<ProductPage />} />
        <Route
          path="/settings/product-lines"
          element={<ProductLineSettingsPage />}
        />
        <Route path="/unique" element={<UniqueValuesHub />} />
        {/* field: productLine | category | careShip */}
        <Route path="/unique/:field" element={<UniqueValuesPage />} />
      </Routes>
    </div>
  );
}
