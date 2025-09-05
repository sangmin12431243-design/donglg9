import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

/** 유틸 */
function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function rid() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}
function onlyDigits(v) {
  return String(v || "").replace(/\D/g, "");
}
function fmtPhone(v) {
  const d = onlyDigits(v);
  if (d.length === 11) return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  return d;
}
function isValidDateStr(v) {
  return /^\d{4}-\d{2}-\d{2}$/.test(v);
}

/** 공통 폼 기본값 */
const EMPTY_ROW = {
  inputDate: today(),
  name: "",
  phone: "",
  birth: "",
  gender: "",
  requestNote: "",
  orderNo: "",
  market: "",
  counselor: "",
  consultDate: "",
  productLine: "",
  modelName: "",
  years: "",
  careShip: "",
  amount: "",
  consultMemo: "",
  channel: "",
  subscribeType: "",
  bestApprovedAt: "",
  bestRequestedAt: "",
  approvedAt: "",
  deliveredAt: "",
  promoBenefit: "",
  payoutMethod: "",
  giftEtc: "",
  giftShippedAt: "",
};

export default function CustomersPage() {
  /** 목록 상태 (localStorage) */
  const [rows, setRows] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("customers") || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("customers", JSON.stringify(rows));
  }, [rows]);

  /** 추가 모달 */
  const [open, setOpen] = useState(false);

  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) =>
        a.inputDate < b.inputDate ? 1 : a.inputDate > b.inputDate ? -1 : 0
      ),
    [rows]
  );

  /** 스타일: 화면 폭 안에 다 들어오도록 조정 (가로 스크롤 제거) */
  const page = {
    width: "100%",
    maxWidth: "100%",
    margin: "20px auto",
    padding: 16,
    fontSize: 13,
    boxSizing: "border-box",
  };
  const btn = { padding: "8px 12px", borderRadius: 8, cursor: "pointer" };
  const card = {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 12,
    background: "#fff",
  };
  const th = {
    padding: 8,
    borderBottom: "1px solid #e5e7eb",
    textAlign: "left",
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
    lineHeight: 1.2,
    fontSize: 12,
  };
  const td = {
    padding: 8,
    borderTop: "1px solid #f1f5f9",
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
    lineHeight: 1.3,
    fontSize: 12,
  };

  /** 목록에 보여줄 컬럼(핵심) */
  const columns = [
    { key: "inputDate", label: "입력날짜" },
    {
      key: "name",
      label: "이름",
      render: (v, r) => (
        <Link
          to={`/customers/${r.id}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#2563eb", textDecoration: "none" }}
          title="새 탭에서 상세 보기"
        >
          {r.name}
        </Link>
      ),
    },
    { key: "phone", label: "연락처", render: (v) => fmtPhone(v) },
    { key: "market", label: "마켓" },
    { key: "consultDate", label: "상담진행일" },
    { key: "productLine", label: "제품군" },
    { key: "modelName", label: "모델명" },
    { key: "years", label: "계약년수" },
    { key: "careShip", label: "케어십형태" },
    { key: "subscribeType", label: "청약방식" },
    { key: "bestRequestedAt", label: "BEST 요청일" },
    { key: "approvedAt", label: "승인일" },
    { key: "deliveredAt", label: "배송완료일" },
  ];

  return (
    <main style={page}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 18 }}>고객 목록</h1>
        <button style={btn} onClick={() => setOpen(true)}>
          + 고객 추가
        </button>
      </div>

      <div style={card}>
        <div style={{ marginBottom: 8, color: "#64748b" }}>
          총 {sorted.length}건
        </div>

        {/* 테이블: 폭 100% + 고정 레이아웃 + 줄바꿈 허용 → 수평 스크롤 제거 */}
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
          }}
        >
          <thead style={{ background: "#f8fafc" }}>
            <tr>
              {columns.map((c) => (
                <th key={c.key} style={th}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{ ...td, color: "#64748b" }}
                >
                  등록된 데이터가 없습니다.
                </td>
              </tr>
            ) : (
              sorted.map((r) => (
                <tr key={r.id}>
                  {columns.map((c) => (
                    <td key={c.key} style={td}>
                      {c.render
                        ? c.render(r[c.key], r)
                        : String(r[c.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <AddCustomerModal
          onClose={() => setOpen(false)}
          onSave={(data) => {
            // 필수 4개만 검증
            const required = ["inputDate", "name", "phone", "market"];
            for (const k of required) {
              if (!String(data[k] || "").trim()) {
                alert("필수 항목을 확인해 주세요: 입력날짜/이름/연락처/마켓");
                return;
              }
            }
            // 형식 보정
            data.phone = onlyDigits(data.phone);
            if (data.amount && isNaN(Number(data.amount))) {
              alert("금액은 숫자만 입력해 주세요.");
              return;
            }
            const dates = [
              "inputDate",
              "birth",
              "consultDate",
              "bestApprovedAt",
              "bestRequestedAt",
              "approvedAt",
              "deliveredAt",
              "giftShippedAt",
            ];
            for (const k of dates) {
              if (data[k] && !isValidDateStr(data[k])) {
                alert(`${k}는 YYYY-MM-DD 형식으로 입력해 주세요.`);
                return;
              }
            }
            const row = { id: rid(), ...data };
            setRows((prev) => [row, ...prev]);
            setOpen(false);
          }}
          initial={{ ...EMPTY_ROW }}
        />
      )}
    </main>
  );
}

/** 입력 모달(추가 전용) */
function AddCustomerModal({ onClose, onSave, initial }) {
  const [form, setForm] = useState(initial);
  const [showExtra, setShowExtra] = useState(false);
  const onChange = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const overlay = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.25)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  };
  const modal = {
    width: "95vw",
    maxWidth: 1400,
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 10px 40px rgba(0,0,0,.25)",
    padding: 16,
    fontSize: 13,
  };
  const grid = {
    display: "grid",
    gap: 10,
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  };
  const field = { display: "grid", gap: 4 };
  const label = { fontSize: 12, fontWeight: 700, color: "#334155" };
  const input = {
    width: "100%",
    height: 32,
    padding: "0 8px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
    outline: "none",
    fontSize: 12,
  };
  const btn = { padding: "8px 12px", borderRadius: 8, cursor: "pointer" };

  const MAIN = [
    ["inputDate", "* 입력날짜", { type: "date" }],
    ["name", "* 이름", {}],
    ["phone", "* 연락처", { placeholder: "010-1234-5678" }],
    ["market", "* 마켓", {}],
    ["consultDate", "상담진행일", { type: "date" }],
    ["productLine", "제품군", {}],
    ["modelName", "모델명", {}],
    [
      "years",
      "계약년수",
      { type: "select", options: ["", "3", "4", "5", "6"] },
    ],
    ["careShip", "케어십형태", {}],
    ["subscribeType", "청약방식", {}],
    ["bestRequestedAt", "BEST 요청일", { type: "date" }],
    ["approvedAt", "승인일", { type: "date" }],
    ["deliveredAt", "배송완료일", { type: "date" }],
  ];
  const EXTRA = [
    ["birth", "생년월일", { type: "date" }],
    ["gender", "성별", { type: "select", options: ["", "남", "여", "기타"] }],
    ["requestNote", "요청사항", {}],
    ["orderNo", "주문번호", {}],
    ["counselor", "상담사", {}],
    ["amount", "금액", { placeholder: "숫자만" }],
    ["consultMemo", "상담내역", {}],
    ["channel", "유입경로", {}],
    ["bestApprovedAt", "BEST 승인일", { type: "date" }],
    ["promoBenefit", "판촉혜택", {}],
    ["payoutMethod", "지급방법", {}],
    ["giftEtc", "기타사은품", {}],
    ["giftShippedAt", "사은품출고일", { type: "date" }],
  ];

  const renderField = ([key, text, opt = {}]) => {
    const val = form[key] ?? "";
    if (opt.type === "select") {
      return (
        <div key={key} style={field}>
          <label style={label}>{text}</label>
          <select value={val} onChange={onChange(key)} style={input}>
            {opt.options.map((o, i) => (
              <option key={i} value={o}>
                {o === "" ? "선택" : o}
              </option>
            ))}
          </select>
        </div>
      );
    }
    return (
      <div key={key} style={field}>
        <label style={label}>{text}</label>
        <input
          type={opt.type || "text"}
          value={val}
          onChange={onChange(key)}
          placeholder={opt.placeholder}
          style={input}
        />
      </div>
    );
  };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={modal} onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 16 }}>고객 추가</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
              }}
            >
              <input
                type="checkbox"
                checked={showExtra}
                onChange={(e) => setShowExtra(e.target.checked)}
              />
              추가필드 보기
            </label>
            <button style={btn} onClick={onClose}>
              닫기
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(form);
          }}
          style={{ display: "grid", gap: 12 }}
        >
          <div style={grid}>
            {MAIN.map(renderField)}
            {showExtra && EXTRA.map(renderField)}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" style={btn} onClick={onClose}>
              취소
            </button>
            <button type="submit" style={btn}>
              저장
            </button>
          </div>
          <div style={{ fontSize: 12, color: "#64748b" }}>
            * 표시된 항목만 필수입니다. (나머지는 선택)
          </div>
        </form>
      </div>
    </div>
  );
}
