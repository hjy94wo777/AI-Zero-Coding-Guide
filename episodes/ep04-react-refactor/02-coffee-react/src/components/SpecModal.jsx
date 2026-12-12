import { useState } from "react";
import { SIZE_OPTIONS } from "../data/menu.js";

// 乐高积木 2：规格选择弹窗组件（自己管理当前选中的温度、甜度、杯型状态）
export default function SpecModal({ product, onClose, onConfirm }) {
  const [temp, setTemp] = useState(product.temps[0]);
  const [sugar, setSugar] = useState(product.sugars[0]);
  const [sizeIndex, setSizeIndex] = useState(0);

  const sizeObj = SIZE_OPTIONS[sizeIndex];
  const unitPrice = product.price + sizeObj.extraPrice;

  function handleConfirm() {
    const specText = `${temp} / ${sugar} / ${sizeObj.label}`;
    onConfirm({
      key: `${product.id}-${specText}`,
      name: product.name,
      specText,
      unitPrice,
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>{product.name}</h3>
            <p className="modal-desc">{product.desc}</p>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="关闭">
            ✕
          </button>
        </div>

        <div className="spec-group">
          <label className="spec-label">温度</label>
          <div className="option-row">
            {product.temps.map((t) => (
              <button
                key={t}
                type="button"
                className={`option-btn ${temp === t ? "selected" : ""}`}
                onClick={() => setTemp(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="spec-group">
          <label className="spec-label">甜度</label>
          <div className="option-row">
            {product.sugars.map((s) => (
              <button
                key={s}
                type="button"
                className={`option-btn ${sugar === s ? "selected" : ""}`}
                onClick={() => setSugar(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="spec-group">
          <label className="spec-label">杯型</label>
          <div className="option-row">
            {SIZE_OPTIONS.map((sz, idx) => (
              <button
                key={sz.label}
                type="button"
                className={`option-btn ${sizeIndex === idx ? "selected" : ""}`}
                onClick={() => setSizeIndex(idx)}
              >
                {sz.label}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <div>
            <span className="modal-price-label">当前单价</span>
            <strong className="modal-price">¥{unitPrice}</strong>
          </div>
          <button className="btn-primary" type="button" onClick={handleConfirm}>
            加入购物车
          </button>
        </div>
      </div>
    </div>
  );
}
