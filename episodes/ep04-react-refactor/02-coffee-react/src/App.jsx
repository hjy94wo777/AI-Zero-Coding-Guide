import { useState } from "react";
import { CATEGORIES, MENU_ITEMS } from "./data/menu.js";
import CoffeeCard from "./components/CoffeeCard.jsx";
import SpecModal from "./components/SpecModal.jsx";
import CartDrawer from "./components/CartDrawer.jsx";

export default function App() {
  // 完整咖啡店的核心状态（数据一变，页面自动刷新）
  const [activeCategory, setActiveCategory] = useState("全部推荐");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [orderSeq, setOrderSeq] = useState(1);
  const [toast, setToast] = useState("");

  const filteredMenu =
    activeCategory === "全部推荐"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  function handleAddToCart(newItem) {
    setCart((prev) => {
      const existing = prev.find((c) => c.key === newItem.key);
      if (existing) {
        return prev.map((c) => (c.key === newItem.key ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...newItem, qty: 1 }];
    });
    setSelectedProduct(null);
    showToast(`已加入：${newItem.name}`);
  }

  function handleChangeQty(key, delta) {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }

  function handleCheckout() {
    if (cart.length === 0) {
      showToast("购物车是空的，请先选一杯咖啡哦！");
      return;
    }
    const code = "A" + String(orderSeq).padStart(3, "0");
    setOrderSeq((n) => n + 1);
    setCart([]);
    setDrawerOpen(false);
    showToast(`🎉 下单成功！取餐码：${code}（共 ¥${totalPrice}）`);
  }

  return (
    <div>
      <header className="hero">
        <div className="hero-inner">
          <span className="badge">精品现磨 · 线上点单</span>
          <h1>☕ 晨光咖啡 Morning Brew</h1>
          <p className="subtitle">现磨精品意式与季节特调 · 手机扫码即点，到店免排队</p>
          <div className="store-meta">
            <span>📍 创意园 A 栋 1 层</span>
            <span>🕒 08:00 - 20:00</span>
            <span>⚡ 平均 3 分钟出杯</span>
          </div>
        </div>
      </header>

      <main className="container">
        <nav className="categories" aria-label="咖啡分类">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cat-pill ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </nav>

        <section className="menu-grid" aria-label="咖啡菜单">
          {filteredMenu.map((item) => (
            <CoffeeCard key={item.id} item={item} onSelect={setSelectedProduct} />
          ))}
        </section>
      </main>

      <button className="cart-fab" type="button" onClick={() => setDrawerOpen(true)}>
        <span>🛒 购物车</span>
        <span className="cart-badge">{totalCount}</span>
        <span className="cart-fab-total">¥{totalPrice}</span>
      </button>

      {selectedProduct && (
        <SpecModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onConfirm={handleAddToCart}
        />
      )}

      {drawerOpen && (
        <CartDrawer
          cart={cart}
          totalCount={totalCount}
          totalPrice={totalPrice}
          onClose={() => setDrawerOpen(false)}
          onChangeQty={handleChangeQty}
          onClear={() => setCart([])}
          onCheckout={handleCheckout}
        />
      )}

      {toast && <div className="toast">{toast}</div>}

      <footer className="footer">
        <p>☕ 晨光咖啡 Morning Brew · 用心做好每一杯咖啡</p>
      </footer>
    </div>
  );
}
