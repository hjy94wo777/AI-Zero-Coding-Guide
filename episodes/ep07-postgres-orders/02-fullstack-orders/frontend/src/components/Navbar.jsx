import { NavLink } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  const isAdmin = user?.role === "admin";

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <NavLink to={isAdmin ? "/admin" : "/"} className="brand">
          ☕ 晨光咖啡 <span>{isAdmin ? "店长工作台" : "Morning Brew"}</span>
        </NavLink>

        <nav className="nav-links" aria-label="主导航">
          {isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              店长后台
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              >
                点单菜单
              </NavLink>
              <NavLink
                to="/orders"
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              >
                我的订单
              </NavLink>
            </>
          )}
        </nav>

        <div className="user-area">
          {user ? (
            <>
              <span className="user-pill">
                {isAdmin ? "🧑‍🍳" : "🙂"} {user.name}
              </span>
              <button type="button" className="btn-outline" onClick={onLogout}>
                退出
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn-add">
              登录 / 切换角色
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}
