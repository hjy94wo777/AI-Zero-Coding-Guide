import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES } from "../data/menu.js";
import { createOrderApi, getMenuApi } from "../services/api.js";
import CoffeeCard from "../components/CoffeeCard.jsx";
import SpecModal from "../components/SpecModal.jsx";
import CartDrawer from "../components/CartDrawer.jsx";

const CART_STORAGE_KEY = "morning_brew_cart";

function loadSavedCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function MenuPage({ user, showToast }) {
  const navigate = useNavigate();
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeCategory, setActiveCategory] = useState("全部推荐");
  const [selectedProduct, setSelectedProduct] = useState(null);
  // EP08：购物车同步持久化到 localStorage，刷新页面商品不丢失！
  const [cart, setCart] = useState(loadSavedCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  async function fetchMenu(showLoading = false) {
    if (showLoading) setLoading(true);
    setLoadError("");
    try {
      const data = await getMenuApi(false);
      setMenu(data);
    } catch (err) {
      setLoadError(`暂时无法加载菜单，请稍后重试（${err.message}）`);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  // 首次加载 + 切回窗口 / 每 10 秒同步最新在售菜单，及时同步店长上下架变更
  useEffect(() => {
    fetchMenu(true);
    const onFocus = () => fetchMenu(false);
    window.addEventListener("focus", onFocus);
    const timer = setInterval(() => fetchMenu(false), 10000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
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
      navigate("/login", { state: { tip: "下单前请先登录" } });
      return;
    }
    try {
      const order = await createOrderApi(user, cart);
      setCart([]);
      setDrawerOpen(false);
      showToast(`🎉 下单成功！取餐码：${order.pickupCode}`);
      navigate("/orders");
    } catch (err) {
      showToast(`⚠️ ${err.message}`);
      // 下单被后端拒绝（如商品刚被下架）时，立即同步最新在售菜单
      fetchMenu(false);
    }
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
        {loadError && <div className="error-banner">⚠️ {loadError}</div>}
        {loading && !loadError && <div className="info-banner">⏳ 正在加载今日菜单...</div>}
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
