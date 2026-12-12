/* =====================================================
   【EP08 升级】前端接口层（services/api.js）
   - loginApi / registerApi / getMeApi ：全部对接真实 FastAPI + PostgreSQL + JWT
   - authFetch() ：自动在每个请求头附加 Authorization: Bearer <token>
   - Token 持久化保存在 localStorage，刷新网页自动恢复登录态！
   - 店长改状态与商品上下架接口将在 EP09 切换真后端。
   ===================================================== */

import { INITIAL_MENU } from "../data/menu.js";

const API_BASE = "http://localhost:8000";
const TOKEN_KEY = "morning_brew_token";

let mockMenu = INITIAL_MENU.map((item) => ({ ...item }));
let mockOrders = [];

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

// 统一封装：自动携带 JWT Bearer Token
async function authFetch(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(`${API_BASE}${path}`, { ...options, headers });
}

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

// 以下 3 个店长写操作将在 EP09 正式接入 /api/admin/* 真后端
export async function updateOrderStatusApi(orderId, nextStatus) {
  mockOrders = mockOrders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
  return { id: orderId, status: nextStatus };
}

export async function toggleProductApi(productId) {
  mockMenu = mockMenu.map((p) => (p.id === productId ? { ...p, isAvailable: !p.isAvailable } : p));
  return mockMenu.find((p) => p.id === productId);
}

export async function addProductApi({ name, category, price, desc }) {
  const newProduct = {
    id: Date.now(),
    name: name.trim(),
    category,
    tag: "新品上市",
    emoji: "✨",
    coverClass: "cover-latte",
    price: Number(price),
    desc: desc.trim() || "店长今日特调新品，欢迎品尝。",
    temps: ["冰", "热"],
    sugars: ["标准糖", "半糖", "无糖"],
    isAvailable: true,
  };
  mockMenu = [newProduct, ...mockMenu];
  return newProduct;
}
