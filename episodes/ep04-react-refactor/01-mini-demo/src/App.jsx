import { useState } from "react";

/* =====================================================
   EP04 第 1 步：30 行极简 React 入门演示（对比 EP02 原生 JS）
   只需要看懂 2 件事：
   1. useState(0) 声明会变化的数据（状态）
   2. 调 setCount(...) 改数据 → React 自动帮你刷新画面！
      再也不用写 getElementById 和手动改 textContent 了！
   ===================================================== */
export default function App() {
  const UNIT_PRICE = 22;
  const [count, setCount] = useState(0); // 状态：已点杯数，初始为 0

  return (
    <div className="mini-wrap">
      <h1 className="mini-title">☕ 晨光咖啡 · React 极简体验</h1>
      <p className="mini-slogan">对比 EP02：没有一行 getElementById，只改状态，画面自动更新！</p>

      <div className="mini-card">
        <h2>冰萃美式</h2>
        <p className="desc">现磨双份浓缩，干净清爽，提神首选。</p>
        <div className="mini-actions">
          <span className="price">¥{UNIT_PRICE}</span>
          <button className="btn-add" onClick={() => setCount(count + 1)}>
            + 来一杯
          </button>
          <button className="btn-ghost" onClick={() => setCount(0)}>
            清空
          </button>
        </div>
      </div>

      <div className="mini-bar">
        已点：<strong>{count}</strong> 杯 ｜ 总价：<strong>¥{count * UNIT_PRICE}</strong>
      </div>
    </div>
  );
}
