import { useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MenuPage from "./pages/MenuPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";

export default function App() {
  // 当前登录用户信息（EP05 为前端 Mock 演示，EP08 接入真实 JWT Token）
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    showToast(`欢迎回来，${loggedInUser.name}！`);
    navigate(loggedInUser.role === "admin" ? "/admin" : "/");
  }

  function handleLogout() {
    setUser(null);
    showToast("已退出登录");
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={handleLogout} />

      <Routes>
        <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
        <Route
          path="/"
          element={
            user?.role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : (
              <MenuPage user={user} showToast={showToast} />
            )
          }
        />
        <Route
          path="/orders"
          element={
            user?.role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : user ? (
              <OrdersPage user={user} />
            ) : (
              <Navigate to="/login" replace state={{ tip: "请先登录后查看你的取餐码订单" }} />
            )
          }
        />
        <Route
          path="/admin"
          element={
            user?.role === "admin" ? (
              <AdminPage user={user} showToast={showToast} />
            ) : (
              <Navigate to="/login" replace state={{ tip: "店长后台仅限店长账号（admin）访问" }} />
            )
          }
        />
        <Route path="*" element={<Navigate to={user?.role === "admin" ? "/admin" : "/"} replace />} />
      </Routes>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
