import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useProducts } from "../context/ProductsContext";
import EditProductModal from "../components/products/EditProductModal";
import { useProductLines } from "../context/ProductLinesContext";

const FIELDS = [
  { key: "productLine", label: "제품군" },
  { key: "category", label: "구분" },
  { key: "careShip", label: "케어십 형태" },
];

export default function UniqueValuesPage() {
  const { field } = useParams(); // 'productLine' | 'category' | 'careShip'
  const nav = useNavigate();
  const { products, setProducts } = useProducts();
  const { productLines } = useProductLines();

  const active = FIELDS.some((f) => f.key === field) ? field : "productLine";
  // 🔧 TS의 ! 제거: fallback을 안전하게 둡니다.
  const fieldMeta = FIELDS.find((f) => f.key === active) || FIELDS[0];

  // 좌측 유니크 목록
  const uniques = useMemo(() => {
    const m = new Map();
    for (const p of products) {
      const v = String(p[active] ?? "").trim();
      if (!v) continue;
      m.set(v, (m.get(v) || 0) + 1);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], "ko"));
  }, [products, active]);

  const [selected, setSelected] = useState(null);
  const [from, setFrom] = useState(""); // 목록 클릭으로만 설정
  const [to, setTo] = useState("");     // 직접 입력
  const [editing, setEditing] = useState(null);

  // 일괄변경
  const bulkRename = () => {
    const f = from.trim();
    const t = to.trim();
    if (!f || !t || f === t) return;

    const changed = products.map((p) =>
      String(p[active]) === f ? { ...p, [active]: t } : p
    );
    setProducts(changed);

    if (selected === f) setSelected(t);
    setFrom("");
    setTo("");
    alert(`"${fieldMeta.label}"에서 "${f}" → "${t}" 로 일괄 변경했습니다.`);
  };

  const filteredRows = useMemo(
    () => (selected ? products.filter((p) => String(p[active]) === selected) : []),
    [products, active, selected]
  );

  const handleUpdateRow = (row) => {
    setProducts((prev) => prev.map((p) => (p.id === row.id ? row : p)));
    setEditing(null);
  };
  const handleDeleteRow = (id) => {
    if (!confirm("해당 행을 삭제할까요?")) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <main style={{ padding: 16 }}>
      <h1>중복 없는 목록 — {fieldMeta.label}</h1>

      {/* 상단 탭 */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {FIELDS.map((f) => (
          <button
            key={f.key}
            onClick={() => {
              setSelected(null);
              nav(`/unique/${f.key}`);
            }}
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              background: f.key === active ? "#eef2ff" : "#fff",
              cursor: "pointer",
            }}
          >
            {f.label}
          </button>
        ))}
        <div style={{ marginLeft: "auto" }}>
          <Link to="/unique" style={{ textDecoration: "none", color: "#2563eb" }}>
            목록 홈
          </Link>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "320px 1fr",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* 좌: 유니크 값 + From/To/버튼 */}
        <section style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
          <h3 style={{ marginTop: 0 }}>
            {fieldMeta.label} 값 ({uniques.length}개)
          </h3>

          {/* From 아래 To, 우측 버튼 (버튼 클릭 보장) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 8,
              alignItems: "end",
              margin: "8px 0 12px",
              position: "relative",
              zIndex: 10,
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6 }}>
              <label>변경대상 (From)</label>
              <input
                value={from}
                readOnly
                placeholder="왼쪽 목록에서 값을 선택하세요"
                style={{ height: 36, padding: "0 10px" }}
              />
              <label>새이름 (To)</label>
              <input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="변경될 새 이름을 입력"
                style={{ height: 36, padding: "0 10px" }}
              />
            </div>
            <button
              onClick={bulkRename}
              disabled={!from || !to}
              title={!from ? "목록에서 변경대상을 선택" : !to ? "새 이름 입력" : "일괄변경"}
              style={{ whiteSpace: "nowrap", minWidth: 110, height: 40 }}
            >
              일괄변경
            </button>
          </div>

          {/* 유니크 목록 */}
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              maxHeight: 420,
              overflowY: "auto",
            }}
          >
            {uniques.length === 0 && (
              <li style={{ color: "#666", padding: 8 }}>값이 없습니다.</li>
            )}
            {uniques.map(([name, count]) => {
              const activeItem = selected === name;
              return (
                <li
                  key={name}
                  onClick={() => {
                    setSelected(name);
                    setFrom(name); // ✅ 목록 클릭 → From 자동 입력
                  }}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 10px",
                    borderTop: "1px solid #f4f4f4",
                    background: activeItem ? "#f5f7ff" : "transparent",
                    cursor: "pointer",
                  }}
                  title={name}
                >
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {name}
                  </span>
                  <span
                    style={{
                      display: "inline-block",
                      minWidth: 26,
                      textAlign: "center",
                      padding: "2px 6px",
                      borderRadius: 999,
                      background: "#f1f5f9",
                    }}
                  >
                    {count}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 우: 선택된 값의 행 */}
        <section
          style={{
            border: "1px solid #eee",
            borderRadius: 10,
            padding: 12,
            position: "relative",
            overflow: "visible",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ marginTop: 0 }}>
              {fieldMeta.label} 선택: {selected ? `"${selected}"` : "(미선택)"}
            </h3>
            {selected && <div style={{ color: "#64748b" }}>{filteredRows.length}건</div>}
          </div>

          {!selected ? (
            <div style={{ color: "#666" }}>왼쪽에서 값을 선택하세요.</div>
          ) : filteredRows.length === 0 ? (
            <div style={{ color: "#666" }}>해당 값에 해당하는 항목이 없습니다.</div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["제품군", "구분", "모델명", "케어십형태", "3년", "4년", "5년", "6년", "작업"].map(
                    (h, i) => (
                      <th
                        key={i}
                        style={{
                          textAlign: i >= 4 ? "right" : "left",
                          padding: 8,
                          borderBottom: "1px solid #ddd",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((p) => (
                  <tr key={p.id}>
                    <td style={tdL}>{p.productLine}</td>
                    <td style={tdL}>{p.category}</td>
                    <td style={tdL}>{p.modelName}</td>
                    <td style={tdL}>{p.careShip}</td>
                    <td style={tdR}>{fmt(p.price3)}</td>
                    <td style={tdR}>{fmt(p.price4)}</td>
                    <td style={tdR}>{fmt(p.price5)}</td>
                    <td style={tdR}>{fmt(p.price6)}</td>
                    <td style={tdR}>
                      <span style={{ display: "inline-flex", gap: 6 }}>
                        <button onClick={() => setEditing(p)} style={{ padding: "4px 8px" }}>
                          수정
                        </button>
                        <button onClick={() => handleDeleteRow(p.id)} style={{ padding: "4px 8px" }}>
                          삭제
                        </button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {editing && (
        <EditProductModal
          onClose={() => setEditing(null)}
          onSubmit={handleUpdateRow}
          productLines={productLines}
          row={editing}
        />
      )}
    </main>
  );
}

const tdL = { padding: 8, borderTop: "1px solid #eee", textAlign: "left" };
const tdR = { padding: 8, borderTop: "1px solid #eee", textAlign: "right" };

function fmt(v) {
  if (v === undefined || v === null || v === "") return "";
  const n = Number(v);
  if (Number.isNaN(n)) return "";
  return n === 0 ? "-" : n.toLocaleString();
}
