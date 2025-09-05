// src/components/products/ProductRow.jsx
function fmtPrice(v) {
  // null/undefined/빈문자 → 빈칸
  if (v === undefined || v === null || v === "") return "";
  const num = Number(v);
  if (Number.isNaN(num)) return "";
  // 0 → 대시("-")
  if (num === 0) return "-";
  // 그 외 → 천 단위
  return num.toLocaleString();
}

export default function ProductRow({ product, onEdit, onDelete }) {
  const {
    productLine,
    category,
    modelName,
    careShip,
    price3,
    price4,
    price5,
    price6,
  } = product;

  const cell = { padding: 8, borderTop: "1px solid #eee" };
  const numCell = { ...cell, textAlign: "right", whiteSpace: "nowrap" };
  const actionCell = { ...cell, textAlign: "right" };
  const btn = {
    padding: "4px 8px",
    border: "1px solid #e5e7eb",
    borderRadius: 6,
    background: "#fff",
    cursor: "pointer",
  };
  const gap = { display: "inline-flex", gap: 6 };

  return (
    <tr>
      <td style={cell}>{productLine}</td>
      <td style={cell}>{category}</td>
      <td style={cell}>{modelName}</td>
      <td style={cell}>{careShip}</td>
      <td style={numCell}>{fmtPrice(price3)}</td>
      <td style={numCell}>{fmtPrice(price4)}</td>
      <td style={numCell}>{fmtPrice(price5)}</td>
      <td style={numCell}>{fmtPrice(price6)}</td>
      <td style={actionCell}>
        <span style={gap}>
          <button type="button" style={btn} onClick={onEdit}>
            수정
          </button>
          <button type="button" style={btn} onClick={onDelete}>
            삭제
          </button>
        </span>
      </td>
    </tr>
  );
}
