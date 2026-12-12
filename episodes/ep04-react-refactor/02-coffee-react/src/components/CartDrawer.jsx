// 乐高积木 3：右侧购物车抽屉组件（纯展示 + 把增减/清空/下单事件回传给父组件 App）
export default function CartDrawer({
  cart,
  totalCount,
  totalPrice,
  onClose,
  onChangeQty,
  onClear,
  onCheckout,
}) {
  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>🛒 我的购物车</h3>
          <div className="drawer-actions">
            <button className="text-btn" type="button" onClick={onClear}>
              清空
            </button>
            <button className="icon-btn" type="button" onClick={onClose} aria-label="关闭">
              ✕
            </button>
          </div>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="empty-cart">购物车还是空的，去选一杯喜欢的咖啡吧 ☕</div>
          ) : (
            cart.map((item) => (
              <div className="cart-item" key={item.key}>
                <div>
                  <div className="cart-item-title">{item.name}</div>
                  <div className="cart-item-spec">
                    {item.specText} · ¥{item.unitPrice}/杯
                  </div>
                </div>
                <div className="qty-controls">
                  <button
                    className="qty-btn"
                    type="button"
                    onClick={() => onChangeQty(item.key, -1)}
                  >
                    -
                  </button>
                  <span>{item.qty}</span>
                  <button
                    className="qty-btn"
                    type="button"
                    onClick={() => onChangeQty(item.key, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="drawer-footer">
          <div className="summary-row">
            <span>
              共 <strong>{totalCount}</strong> 杯
            </span>
            <span>
              合计 <strong className="price">¥{totalPrice}</strong>
            </span>
          </div>
          <button className="btn-primary full-width" type="button" onClick={onCheckout}>
            立即下单
          </button>
        </div>
      </aside>
    </div>
  );
}
