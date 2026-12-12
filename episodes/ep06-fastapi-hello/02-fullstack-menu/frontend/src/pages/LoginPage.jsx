import { useState } from "react";
import { useLocation } from "react-router-dom";
import { loginApi } from "../services/api.js";

export default function LoginPage({ onLoginSuccess }) {
  const location = useLocation();
  const [username, setUsername] = useState("customer");
  const [password, setPassword] = useState("123");
  const [error, setError] = useState("");

  async function doLogin(u, p) {
    setError("");
    try {
      const res = await loginApi(u, p);
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    doLogin(username, password);
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>登录晨光咖啡</h1>
        <p className="auth-sub">欢迎光临晨光咖啡，登录后即可在线点单</p>

        {location.state?.tip && <div className="info-banner">💡 {location.state.tip}</div>}
        {error && <div className="error-banner">⚠️ {error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            账号
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入账号"
              required
            />
          </label>

          <label>
            密码
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              required
            />
          </label>

          <button type="submit" className="btn-primary full-width">
            登录
          </button>
        </form>

        <div className="quick-login">
          <p>快捷体验账号：</p>
          <div className="quick-row">
            <button
              type="button"
              className="btn-outline"
              onClick={() => doLogin("customer", "123")}
            >
              🙂 顾客体验登录
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => doLogin("admin", "123")}
            >
              🧑‍🍳 店长体验登录
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
