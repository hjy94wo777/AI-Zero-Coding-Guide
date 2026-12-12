/* =====================================================
   【核心架构亮点】前端接口层（services/api.js）
   - EP05 阶段：用内存假数据（Mock）模拟登录、菜单、下单、店长操作
   - EP06 ~ EP09 阶段：页面 UI 一行不用大改，只需把这里的函数体
     替换成真实的 fetch("http://localhost:8000/api/...") 即可！
   ===================================================== */

import { INITIAL_MENU } from "../data/menu.js";

// 演示账号表（EP08 将迁移到 SQLite users 表 + bcrypt 密码哈希 + JWT）
const MOCK_USERS = [
  { username: "customer", password: "123", name: "咖啡爱好者", role: "customer" },
  { username: "admin", password: "123", name: "晨光店长", role: "admin" },
];

// 本地内存数据库（刷新页面会重置 —— 正好呼应为什么 EP06~EP07 需要真后端和数据库）
let mockMenu = INITIAL_MENU.map((item) => ({ ...item }));
let mockOrders = [
  {
    id: 1,
    pickupCode: "A001",
    username: "customer",
    customerName: "咖啡爱好者",
    status: "making",
    totalPrice: 32,
    createdAt: "10:15:20",
    items: [
      {
        name: "冰燕麦拿铁",
        specText: "冰 / 半糖 / 大杯 (+¥4)",
        unitPrice: 32,
        qty: 1,
      },
    ],
  },
];
let nextOrderSeq = 2;
let nextProductId = 7;

export async function loginApi(username, password) {
  const user = MOCK_USERS.find(
    (u) => u.username === username.trim() && u.password === password
  );
  if (!user) {
    throw new Error("账号或密码错误（演示账号：customer / admin，密码均为 123）");
  }
  return {
    token: `mock-jwt-${user.role}-${Date.now()}`,
    user: { username: user.username, name: user.name, role: user.role },
  };
}

export async function getMenuApi(includeUnavailable = false) {
  return includeUnavailable
    ? mockMenu.map((item) => ({ ...item }))
    : mockMenu.filter((item) => item.isAvailable).map((item) => ({ ...item }));
}

export async function createOrderApi(user, cartItems) {
  const pickupCode = "A" + String(nextOrderSeq++).padStart(3, "0");
  const totalPrice = cartItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const now = new Date().toTimeString().slice(0, 8);

  const newOrder = {
    id: Date.now(),
    pickupCode,
    username: user.username,
    customerName: user.name,
    status: "pending",
    totalPrice,
    createdAt: now,
    items: cartItems.map((i) => ({ ...i })),
  };
  mockOrders = [newOrder, ...mockOrders];
  return newOrder;
}

export async function getOrdersApi(user) {
  if (user.role === "admin") {
    return mockOrders.map((o) => ({ ...o }));
  }
  return mockOrders.filter((o) => o.username === user.username).map((o) => ({ ...o }));
}

export async function updateOrderStatusApi(orderId, nextStatus) {
  mockOrders = mockOrders.map((o) =>
    o.id === orderId ? { ...o, status: nextStatus } : o
  );
  return mockOrders.find((o) => o.id === orderId);
}

export async function toggleProductApi(productId) {
  mockMenu = mockMenu.map((p) =>
    p.id === productId ? { ...p, isAvailable: !p.isAvailable } : p
  );
  return mockMenu.find((p) => p.id === productId);
}

export async function addProductApi({ name, category, price, desc }) {
  const newProduct = {
    id: nextProductId++,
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
