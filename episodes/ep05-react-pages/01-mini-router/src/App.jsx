import { Link, Route, Routes } from "react-router-dom";

/* =====================================================
   EP05 第 1 步：35 行极简前端路由演示（SPA 单页应用）
   只需要看懂 3 个标签：
   1. <Link to="/orders"> ：代替传统 <a> 标签，点击切换网址但不刷新页面！
   2. <Routes>            ：路由总开关，根据当前网址决定展示哪一页
   3. <Route path="..." element={...} /> ：网址和页面组件的一一映射表
   ===================================================== */

function MenuHome() {
  return <div className="page-box">☕ 这里是【点单页】（网址：/）</div>;
}

function OrdersView() {
  return <div className="page-box">🎫 这里是【取餐码订单页】（网址：/orders）</div>;
}

function AdminView() {
  return <div className="page-box">🧑‍🍳 这里是【店长后台页】（网址：/admin）</div>;
}

export default function App() {
  return (
    <div className="wrap">
      <h1>晨光咖啡 · 极简多页面路由</h1>
      <p className="hint">点击下面导航，注意看浏览器地址栏变了，但左上角刷新按钮没有转圈！</p>

      {/* 导航栏：用 Link 跳转，不会整页白屏刷新 */}
      <nav className="nav">
        <Link to="/">☕ 点单页</Link>
        <Link to="/orders">🎫 我的订单</Link>
        <Link to="/admin">🧑‍🍳 店长后台</Link>
      </nav>

      {/* 路由表：网址匹配到哪一条，就在这里渲染哪个组件 */}
      <Routes>
        <Route path="/" element={<MenuHome />} />
        <Route path="/orders" element={<OrdersView />} />
        <Route path="/admin" element={<AdminView />} />
      </Routes>
    </div>
  );
}
