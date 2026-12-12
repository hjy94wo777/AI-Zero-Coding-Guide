/* =====================================================
   【EP09 里程碑：100% 真接口，零 Mock！】
   所有顾客端与店长端读写操作均已对接 Python FastAPI + PostgreSQL 16。
   ===================================================== */

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";
const TOKEN_KEY = "morning_brew_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function parseJsonOrThrow(res, fallbackMsg) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      clearToken();
    }
    throw new Error(data.detail || `${fallbackMsg}（状态码：${res.status}）`);
  }
  return data;
}

async function authFetch(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(`${API_BASE}${path}`, { ...options, headers });
}

// ---------- 认证 ----------
export async function loginApi(username, password) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await parseJsonOrThrow(res, "登录失败");
  setToken(data.token);
  return data;
}

export async function registerApi(username, name, password) {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, name, password }),
  });
  const data = await parseJsonOrThrow(res, "注册失败");
  setToken(data.token);
  return data;
}

export async function getMeApi() {
  const res = await authFetch("/api/auth/me");
  return parseJsonOrThrow(res, "登录态已失效");
}

// ---------- 菜单与顾客下单 ----------
export async function getMenuApi(includeUnavailable = false) {
  const res = await fetch(`${API_BASE}/api/menu?include_unavailable=${includeUnavailable}`);
  return parseJsonOrThrow(res, "获取菜单失败");
}

export async function createOrderApi(_user, cartItems) {
  const res = await authFetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: cartItems.map((i) => ({
        name: i.name,
        specText: i.specText,
        unitPrice: i.unitPrice,
        qty: i.qty,
      })),
    }),
  });
  return parseJsonOrThrow(res, "下单失败");
}

export async function getOrdersApi() {
  const res = await authFetch("/api/orders");
  return parseJsonOrThrow(res, "获取订单失败");
}

// ---------- 店长后台（EP09 全部切换为真实 /api/admin/* 接口） ----------
export async function updateOrderStatusApi(orderId, nextStatus) {
  const res = await authFetch(`/api/admin/orders/${orderId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: nextStatus }),
  });
  return parseJsonOrThrow(res, "更新订单状态失败");
}

export async function toggleProductApi(productId) {
  const res = await authFetch(`/api/admin/products/${productId}/toggle`, {
    method: "PATCH",
  });
  return parseJsonOrThrow(res, "切换商品上下架状态失败");
}

export async function addProductApi({ name, category, price, desc }) {
  const res = await authFetch("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, category, price: Number(price), desc }),
  });
  return parseJsonOrThrow(res, "新增商品失败");
}
