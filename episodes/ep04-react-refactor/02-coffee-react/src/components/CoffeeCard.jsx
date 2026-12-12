// 乐高积木 1：单张咖啡卡片组件（通过 props 接收咖啡数据和点击回调）
export default function CoffeeCard({ item, onSelect }) {
  return (
    <article className="coffee-card">
      <div className={`card-cover ${item.coverClass}`}>
        <span className="card-tag">{item.tag}</span>
        <span className="card-emoji">{item.emoji}</span>
      </div>

      <div className="card-body">
        <div className="card-header">
          <h2>{item.name}</h2>
          <span className="price">¥{item.price}</span>
        </div>
        <p className="desc">{item.desc}</p>
        <div className="card-footer">
          <span className="spec-hint">
            {item.temps.join("/")} · {item.category}
          </span>
          <button className="btn-add" type="button" onClick={() => onSelect(item)}>
            + 选规格
          </button>
        </div>
      </div>
    </article>
  );
}
