/* =====================================================
   晨光咖啡 Morning Brew — EP02 完整交互逻辑（app.js）
   结构拆解（只看 4 大块，不用逐行死背）：
   1. 数据区（菜单列表 + 当前状态）
   2. 菜单渲染 & 分类筛选
   3. 规格弹窗逻辑（冰热 / 甜度 / 杯型动态加价）
   4. 购物车逻辑（加入 / 增减 / 清空 / 模拟下单）
   ===================================================== */

// ---------- 1. 数据区 ----------
const MENU_ITEMS = [
  {
    id: 1,
    name: "冰燕麦拿铁",
    category: "燕麦奶咖",
    tag: "招牌必点",
    emoji: "🥛",
    coverClass: "cover-latte",
    price: 28,
    desc: "中深烘坚果风味浓缩 + 丝滑燕麦奶，乳糖不耐受友好，尾韵带微微焦糖甜。",
    temps: ["冰", "热"],
    sugars: ["标准糖", "半糖", "无糖"],
  },
  {
    id: 2,
    name: "冰萃美式",
    category: "经典意式",
    tag: "提神首选",
    emoji: "🧊",
    coverClass: "cover-americano",
    price: 22,
    desc: "埃塞俄比亚水洗豆双份浓缩，干净清冽，隐约柑橘与黑巧香气。",
    temps: ["冰", "热"],
    sugars: ["无糖", "半糖", "标准糖"],
  },
  {
    id: 3,
    name: "厚乳 Dirty",
    category: "经典意式",
    tag: "店长推荐",
    emoji: "🤎",
    coverClass: "cover-dirty",
    price: 30,
    desc: "冰博克厚乳铺底，热浓缩缓慢萃取分层，建议不搅拌大口喝体验冰火层次。",
    temps: ["仅冰饮"],
    sugars: ["黄金比例(无额外糖)"],
  },
  {
    id: 4,
    name: "生椰拿铁",
    category: "燕麦奶咖",
    tag: "人气爆款",
    emoji: "🥥",
    coverClass: "cover-coconut",
    price: 26,
    desc: "冷榨生椰乳碰撞现磨意式浓缩，入口清甜丝滑，下午茶解腻神器。",
    temps: ["冰", "热"],
    sugars: ["标准糖", "半糖", "无糖"],
  },
  {
    id: 5,
    name: "鲜橙冰美式",
    category: "清爽特调",
    tag: "季节限定",
    emoji: "🍊",
    coverClass: "cover-orange",
    price: 29,
    desc: "现榨甜橙汁与气泡水打底，顶部注入浅烘浓缩，酸甜清爽像喝果汁。",
    temps: ["仅冰饮"],
    sugars: ["标准糖", "少糖"],
  },
  {
    id: 6,
    name: "海盐黑巧摩卡",
    category: "清爽特调",
    tag: "甜品风味",
    emoji: "🍫",
    coverClass: "cover-mocha",
    price: 32,
    desc: "70% 法芙娜黑巧酱融合鲜奶与浓缩，点缀一抹海盐，甜而不腻。",
    temps: ["冰", "热"],
    sugars: ["标准糖", "半糖"],
  },
];

const SIZE_OPTIONS = [
  { label: "中杯 (常规)", extraPrice: 0 },
  { label: "大杯 (+¥4)", extraPrice: 4 },
];

// 当前状态（存在浏览器内存里：刷新页面会重置）
let activeCategory = "全部推荐";
let cart = [];
let selectedProduct = null;
let selectedSpec = { temp: "", sugar: "", sizeIndex: 0 };
let orderSequence = 1;

// 抓取页面元素
const menuGrid = document.getElementById("menu-grid");
const categoryNav = document.getElementById("category-nav");
const cartFab = document.getElementById("cart-fab");
const cartBadge = document.getElementById("cart-badge");
const cartFabTotal = document.getElementById("cart-fab-total");

const specModal = document.getElementById("spec-modal");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const tempOptionsEl = document.getElementById("temp-options");
const sugarOptionsEl = document.getElementById("sugar-options");
const sizeOptionsEl = document.getElementById("size-options");
const modalPriceEl = document.getElementById("modal-price");
const confirmAddBtn = document.getElementById("confirm-add-btn");
const modalCloseBtn = document.getElementById("modal-close");

const cartDrawer = document.getElementById("cart-drawer");
const cartItemsEl = document.getElementById("cart-items");
const drawerCountEl = document.getElementById("drawer-count");
const drawerTotalEl = document.getElementById("drawer-total");
const drawerCloseBtn = document.getElementById("drawer-close");
const clearCartBtn = document.getElementById("clear-cart-btn");
const checkoutBtn = document.getElementById("checkout-btn");
const toastEl = document.getElementById("toast");

// ---------- 2. 菜单渲染 & 分类筛选 ----------
function renderMenu() {
  const filtered =
    activeCategory === "全部推荐"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  menuGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="coffee-card">
        <div class="card-cover ${item.coverClass}">
          <span class="card-tag">${item.tag}</span>
          <span class="card-emoji">${item.emoji}</span>
        </div>
        <div class="card-body">
          <div class="card-header">
            <h2>${item.name}</h2>
            <span class="price">¥${item.price}</span>
          </div>
          <p class="desc">${item.desc}</p>
          <div class="card-footer">
            <span class="spec-hint">${item.temps.join("/")} · ${item.category}</span>
            <button class="btn-add" type="button" data-id="${item.id}">+ 选规格</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

categoryNav.addEventListener("click", (event) => {
  const btn = event.target.closest(".cat-pill");
  if (!btn) return;
  activeCategory = btn.dataset.category;
  categoryNav.querySelectorAll(".cat-pill").forEach((el) => el.classList.remove("active"));
  btn.classList.add("active");
  renderMenu();
});

menuGrid.addEventListener("click", (event) => {
  const btn = event.target.closest(".btn-add");
  if (!btn) return;
  const productId = Number(btn.dataset.id);
  openSpecModal(productId);
});

// ---------- 3. 规格选择弹窗 ----------
function openSpecModal(productId) {
  selectedProduct = MENU_ITEMS.find((item) => item.id === productId);
  if (!selectedProduct) return;

  selectedSpec = {
    temp: selectedProduct.temps[0],
    sugar: selectedProduct.sugars[0],
    sizeIndex: 0,
  };

  modalTitle.textContent = selectedProduct.name;
  modalDesc.textContent = selectedProduct.desc;
  renderSpecOptions();
  specModal.classList.remove("hidden");
}

function renderSpecOptions() {
  tempOptionsEl.innerHTML = selectedProduct.temps
    .map(
      (t) =>
        `<button type="button" class="option-btn ${selectedSpec.temp === t ? "selected" : ""}" data-temp="${t}">${t}</button>`
    )
    .join("");

  sugarOptionsEl.innerHTML = selectedProduct.sugars
    .map(
      (s) =>
        `<button type="button" class="option-btn ${selectedSpec.sugar === s ? "selected" : ""}" data-sugar="${s}">${s}</button>`
    )
    .join("");

  sizeOptionsEl.innerHTML = SIZE_OPTIONS.map(
    (sz, idx) =>
      `<button type="button" class="option-btn ${selectedSpec.sizeIndex === idx ? "selected" : ""}" data-size="${idx}">${sz.label}</button>`
  ).join("");

  const finalPrice = selectedProduct.price + SIZE_OPTIONS[selectedSpec.sizeIndex].extraPrice;
  modalPriceEl.textContent = `¥${finalPrice}`;
}

tempOptionsEl.addEventListener("click", (e) => {
  if (!e.target.dataset.temp) return;
  selectedSpec.temp = e.target.dataset.temp;
  renderSpecOptions();
});

sugarOptionsEl.addEventListener("click", (e) => {
  if (!e.target.dataset.sugar) return;
  selectedSpec.sugar = e.target.dataset.sugar;
  renderSpecOptions();
});

sizeOptionsEl.addEventListener("click", (e) => {
  if (e.target.dataset.size === undefined) return;
  selectedSpec.sizeIndex = Number(e.target.dataset.size);
  renderSpecOptions();
});

modalCloseBtn.addEventListener("click", () => specModal.classList.add("hidden"));
specModal.addEventListener("click", (e) => {
  if (e.target === specModal) specModal.classList.add("hidden");
});

confirmAddBtn.addEventListener("click", () => {
  const sizeObj = SIZE_OPTIONS[selectedSpec.sizeIndex];
  const unitPrice = selectedProduct.price + sizeObj.extraPrice;
  const specText = `${selectedSpec.temp} / ${selectedSpec.sugar} / ${sizeObj.label}`;
  const itemKey = `${selectedProduct.id}-${specText}`;

  const existing = cart.find((c) => c.key === itemKey);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key: itemKey,
      name: selectedProduct.name,
      specText,
      unitPrice,
      qty: 1,
    });
  }

  specModal.classList.add("hidden");
  renderCart();
  showToast(`已加入：${selectedProduct.name}（${selectedSpec.temp}）`);
});

// ---------- 4. 购物车渲染与模拟下单 ----------
function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  cartBadge.textContent = totalCount;
  cartFabTotal.textContent = `¥${totalPrice}`;
  drawerCountEl.textContent = totalCount;
  drawerTotalEl.textContent = `¥${totalPrice}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<div class="empty-cart">购物车还是空的，去选一杯喜欢的咖啡吧 ☕</div>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item, idx) => `
      <div class="cart-item">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-spec">${item.specText} · ¥${item.unitPrice}/杯</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" type="button" data-action="dec" data-idx="${idx}">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" type="button" data-action="inc" data-idx="${idx}">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

cartItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".qty-btn");
  if (!btn) return;
  const idx = Number(btn.dataset.idx);
  if (btn.dataset.action === "inc") {
    cart[idx].qty += 1;
  } else {
    cart[idx].qty -= 1;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
  }
  renderCart();
});

cartFab.addEventListener("click", () => cartDrawer.classList.remove("hidden"));
drawerCloseBtn.addEventListener("click", () => cartDrawer.classList.add("hidden"));
cartDrawer.addEventListener("click", (e) => {
  if (e.target === cartDrawer) cartDrawer.classList.add("hidden");
});

clearCartBtn.addEventListener("click", () => {
  cart = [];
  renderCart();
});

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("购物车是空的，请先选一杯咖啡哦！");
    return;
  }
  const code = "A" + String(orderSequence++).padStart(3, "0");
  const total = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  cart = [];
  renderCart();
  cartDrawer.classList.add("hidden");
  showToast(`🎉 下单成功！取餐码：${code}（共 ¥${total}）`);
});

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2600);
}

// 页面首次加载时初始化渲染
renderMenu();
renderCart();
