import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES } from "../data/menu.js";
import { createOrderApi, getMenuApi } from "../services/api.js";
import CoffeeCard from "../components/CoffeeCard.jsx";
import SpecModal from "../components/SpecModal.jsx";
import CartDrawer from "../components/CartDrawer.jsx";

export default function MenuPage({ user, showToast }) {
  const navigate = useNavigate();
  const [menu, setMenu] = useState([]);
  const [activeCategory, setActiveCategory] = useState("全部推荐");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // 通过 services/api.js 拉取菜单（EP06 只需改 api.js，这里一行不动）
  useEffect(() => {
    getMenuApi(false).then(setMenu);
  }, []);

  const filteredMenu =
    activeCategory === "全部推荐"
      ? menu
      : menu.filter((item) => item.category === activeCategory);

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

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

  async function handleCheckout() {
    if (cart.length === 0) {
      showToast("购物车是空的，请先选一杯咖啡哦！");
      return;
    }
    if (!user) {
      setDrawerOpen(false);
      navigate("/login", { state: { tip: "下单前请先登录（可一键体验顾客账号）" } });
      return;
    }
    const order = await createOrderApi(user, cart);
    setCart([]);
    setDrawerOpen(false);
    showToast(`🎉 下单成功！取餐码：${order.pickupCode}`);
    navigate("/orders");
  }

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <span className="badge">精品现磨 · 线上点单</span>
          <h1>☕ 晨光咖啡 Morning Brew</h1>
          <p className="subtitle">现磨精品意式与季节特调 · 手机扫码即点，到店免排队</p>
        </div>
      </section>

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
    </>
  );
}
