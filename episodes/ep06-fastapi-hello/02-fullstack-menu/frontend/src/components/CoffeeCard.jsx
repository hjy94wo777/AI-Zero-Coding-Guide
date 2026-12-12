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
