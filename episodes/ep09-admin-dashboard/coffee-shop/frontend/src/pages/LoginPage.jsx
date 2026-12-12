import { useState } from "react";
import { useLocation } from "react-router-dom";
import { loginApi, registerApi } from "../services/api.js";

export default function LoginPage({ onLoginSuccess }) {
  const location = useLocation();
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("customer");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("123");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function doLogin(u, p) {
    setError("");
    setSubmitting(true);
    try {
      const res = await loginApi(u, p);
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (mode === "login") {
      await doLogin(username, password);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await registerApi(username, name || username, password);
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>{mode === "login" ? "登录晨光咖啡" : "注册新顾客账号"}</h1>
        <p className="auth-sub">
          {mode === "login"
            ? "欢迎光临晨光咖啡，登录后即可在线点单与查看制作进度"
            : "创建您的晨光咖啡账号，畅享快捷在线点单"}
        </p>

        <div className="quick-row" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={mode === "login" ? "btn-add" : "btn-outline"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            账号登录
          </button>
          <button
            type="button"
            className={mode === "register" ? "btn-add" : "btn-outline"}
            onClick={() => {
              setMode("register");
              setUsername("");
              setPassword("");
              setError("");
            }}
          >
            注册新顾客
          </button>
        </div>

        {location.state?.tip && <div className="info-banner">💡 {location.state.tip}</div>}
        {error && <div className="error-banner">⚠️ {error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            账号（用户名）
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入账号"
              required
            />
          </label>

          {mode === "register" && (
            <label>
              昵称
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：爱喝拿铁的小明"
                required
              />
            </label>
          )}

          <label>
            密码
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码（至少 3 位）"
              required
            />
          </label>

          <button type="submit" className="btn-primary full-width" disabled={submitting}>
            {submitting ? "请稍候..." : mode === "login" ? "登录" : "注册"}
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
