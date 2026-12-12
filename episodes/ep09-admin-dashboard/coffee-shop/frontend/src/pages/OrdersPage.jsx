import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ORDER_STATUS_STEPS } from "../data/menu.js";
import { getOrdersApi } from "../services/api.js";

export default function OrdersPage({ user }) {
  const [orders, setOrders] = useState([]);

  // 【CS 知识点：短轮询 Short Polling】
  // 每 3 秒自动向后端拉取一次最新订单状态，店长后台一点“推进状态”，顾客端自动更新！
  useEffect(() => {
    let active = true;
    const fetchLatest = () => {
      getOrdersApi()
        .then((data) => {
          if (active) setOrders(data);
        })
        .catch(() => {});
    };

    fetchLatest();
    const timer = setInterval(fetchLatest, 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user]);

  return (
    <main className="container">
      <div className="page-head">
        <div>
          <h1>🎫 我的订单与取餐码</h1>
          <p className="page-sub">
            当前账号：{user.name} · 制作进度将自动更新
          </p>
        </div>
        <Link to="/" className="btn-add">
          + 再来一杯
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-panel">
          <p>还没有订单记录，快去选一杯喜欢的咖啡吧 ☕</p>
          <Link to="/" className="btn-primary">
            去点单
          </Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => {
            const currentIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
            return (
              <article className="order-card" key={order.id}>
                <div className="order-top">
                  <div>
                    <span className="pickup-label">取餐码</span>
                    <div className="pickup-code">{order.pickupCode}</div>
                  </div>
                  <div className="order-meta">
                    <span className="status-chip">
                      {ORDER_STATUS_STEPS[currentIdx]?.label || order.status}
                    </span>
                    <span className="order-time">下单时间：{order.createdAt}</span>
                  </div>
                </div>

                <div className="stepper">
                  {ORDER_STATUS_STEPS.map((step, idx) => (
                    <div
                      key={step.key}
                      className={`step-item ${idx <= currentIdx ? "done" : ""}`}
                    >
                      <span className="step-dot">{idx <= currentIdx ? "✓" : idx + 1}</span>
                      <span>{step.label}</span>
                    </div>
                  ))}
                </div>

                <ul className="order-items">
                  {order.items.map((item, i) => (
                    <li key={i}>
                      <span>
                        {item.name} <small>({item.specText})</small> × {item.qty}
                      </span>
                      <strong>¥{item.unitPrice * item.qty}</strong>
                    </li>
                  ))}
                </ul>

                <div className="order-foot">
                  <span>下单人：{order.customerName}</span>
                  <span>
                    实付合计：<strong className="price">¥{order.totalPrice}</strong>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
