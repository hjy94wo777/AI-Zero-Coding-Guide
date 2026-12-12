/* =====================================================
   极简 JavaScript 核心三步套路：
   ① 存数据（状态） → ② 找页面元素 → ③ 监听点击并更新画面
   ===================================================== */

// 第 1 步：准备“数据”（存在浏览器内存里，刷新网页就会归零）
const UNIT_PRICE = 22; // 单价固定 22 元
let count = 0;         // 当前点了 0 杯（let 表示这个数字后面会变）

// 第 2 步：通过 id 身份证，抓住 HTML 里的按钮和数字显示区
const buyBtn = document.getElementById("buy-btn");
const resetBtn = document.getElementById("reset-btn");
const countText = document.getElementById("count");
const totalText = document.getElementById("total");

// 封装一个“刷新画面”的小函数：把最新数据写回网页
function render() {
  countText.textContent = count;
  totalText.textContent = "¥" + count * UNIT_PRICE;
  console.log("当前已点杯数:", count, "总价:", count * UNIT_PRICE);
}

// 第 3 步：监听“点击事件”——用户点一下，数据变一下，画面跟着刷新
buyBtn.addEventListener("click", function () {
  count = count + 1;
  render();
});

resetBtn.addEventListener("click", function () {
  count = 0;
  render();
});
