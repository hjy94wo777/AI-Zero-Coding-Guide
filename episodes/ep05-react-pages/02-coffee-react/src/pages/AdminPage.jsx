import { useEffect, useState } from "react";
import { CATEGORIES, ORDER_STATUS_STEPS } from "../data/menu.js";
import {
  addProductApi,
  getMenuApi,
  getOrdersApi,
  toggleProductApi,
  updateOrderStatusApi,
} from "../services/api.js";

export default function AdminPage({ user, showToast }) {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("经典意式");
  const [price, setPrice] = useState("28");
  const [desc, setDesc] = useState("");

  async function refreshAll() {
    const [orderList, menuList] = await Promise.all([
      getOrdersApi(user),
      getMenuApi(true),
    ]);
    setOrders(orderList);
    setProducts(menuList);
  }

  useEffect(() => {
    refreshAll();
  }, []);

  async function handleAdvanceStatus(order) {
    const idx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
    if (idx >= ORDER_STATUS_STEPS.length - 1) return;
    const next = ORDER_STATUS_STEPS[idx + 1];
    await updateOrderStatusApi(order.id, next.key);
    showToast(`订单 ${order.pickupCode} 已更新为：${next.label}`);
    refreshAll();
  }

  async function handleToggleProduct(product) {
    await toggleProductApi(product.id);
    showToast(`${product.name} 已${product.isAvailable ? "下架" : "重新上架"}`);
    refreshAll();
  }

  async function handleAddProduct(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await addProductApi({ name, category, price, desc });
    setName("");
    setDesc("");
    showToast(`新品「${name}」已上架，去点单页看看吧！`);
    refreshAll();
  }

  return (
    <main className="container">
      <div className="page-head">
        <div>
          <h1>🧑‍🍳 店长管理后台</h1>
          <p className="page-sub">管理全店实时订单制作进度，以及咖啡商品的上架与下架</p>
        </div>
      </div>

      {/* 板块 1：实时订单看板 */}
      <section className="admin-section">
        <h2>📋 实时订单看板（共 {orders.length} 单）</h2>
        <div className="order-list">
          {orders.map((order) => {
            const idx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
            const nextStep = ORDER_STATUS_STEPS[idx + 1];
            return (
              <div className="admin-order-row" key={order.id}>
                <div>
                  <strong className="pickup-inline">{order.pickupCode}</strong>
                  <span className="status-chip">{ORDER_STATUS_STEPS[idx]?.label}</span>
                  <div className="admin-order-detail">
                    {order.customerName} ·{" "}
                    {order.items.map((i) => `${i.name}×${i.qty}`).join("，")} · ¥{order.totalPrice}
                  </div>
                </div>
                {nextStep ? (
                  <button
                    type="button"
                    className="btn-add"
                    onClick={() => handleAdvanceStatus(order)}
                  >
                    推进到「{nextStep.label}」→
                  </button>
                ) : (
                  <span className="done-text">✅ 已完结</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 板块 2：商品上下架 + 新增新品 */}
      <section className="admin-section">
        <h2>☕ 商品管理（上架 / 下架 / 新增）</h2>

        <form className="new-product-form" onSubmit={handleAddProduct}>
          <input
            type="text"
            placeholder="新品名称（如：桂花拿铁）"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.filter((c) => c !== "全部推荐").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            placeholder="价格"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="一句话风味简介"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            + 上架新品
          </button>
        </form>

        <div className="product-table">
          {products.map((p) => (
            <div className="product-row" key={p.id}>
              <div>
                <strong>
                  {p.emoji} {p.name}
                </strong>{" "}
                <span className="muted">
                  ({p.category} · ¥{p.price})
                </span>
              </div>
              <button
                type="button"
                className={p.isAvailable ? "btn-outline" : "btn-add"}
                onClick={() => handleToggleProduct(p)}
              >
                {p.isAvailable ? "点击下架" : "已下架 · 恢复上架"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
