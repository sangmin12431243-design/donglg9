import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

/* ====== 로컬 저장/유틸 ====== */
function loadAll() {
  try {
    return JSON.parse(localStorage.getItem("customers") || "[]");
  } catch {
    return [];
  }
}
function saveAll(list) {
  localStorage.setItem("customers", JSON.stringify(list));
}
function onlyDigits(v) {
  return String(v || "").replace(/\D/g, "");
}
function isValidDateStr(v) {
  return /^\d{4}-\d{2}-\d{2}$/.test(v);
}
function nowYmdHm() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
    d.getHours()
  )}:${p(d.getMinutes())}`;
}

/* ====== 페이지 ====== */
export default function CustomerDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();

  const [rows, setRows] = useState(loadAll());
  const row = useMemo(() => rows.find((r) => r.id === id), [rows, id]);
  const [edit, setEdit] = useState(null); // 편집 폼 상태(null이면 보기 모드)

  useEffect(() => {
    setRows(loadAll());
  }, []);

  // consultMemo(문자열) → consultLogs(배열) 1회 마이그레이션
  useEffect(() => {
    if (!row) return;
    if (!Array.isArray(row.consultLogs)) {
      const seeded = row.consultMemo
        ? [{ ts: nowYmdHm(), text: String(row.consultMemo) }]
        : [];
      const next = rows.map((r) =>
        r.id === row.id ? { ...r, consultLogs: seeded, consultMemo: "" } : r
      );
      setRows(next);
      saveAll(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row && row.id]);

  if (!row) {
    return (
      <main style={{ maxWidth: 1100, margin: "16px auto", padding: 12 }}>
        <h1 style={{ marginTop: 0, textAlign: "center" }}>고객 상세</h1>
        <div style={{ textAlign: "center" }}>해당 고객을 찾을 수 없습니다.</div>
        <div
          style={{ display: "flex", justifyContent: "center", marginTop: 10 }}
        >
          <button onClick={() => nav("/customers")} style={btnStyle}>
            목록으로
          </button>
        </div>
      </main>
    );
  }

  const startEdit = () => setEdit({ ...row });
  const cancelEdit = () => setEdit(null);
  const onChange = (k) => (e) =>
    setEdit((f) => ({ ...f, [k]: e.target.value }));

  const saveEdit = () => {
    const required = ["inputDate", "name", "phone", "market"];
    for (const k of required) {
      if (!String(edit[k] || "").trim()) {
        alert("필수 항목(입력날짜/이름/연락처/마켓)을 확인해 주세요.");
        return;
      }
    }
    edit.phone = onlyDigits(edit.phone);
    if (edit.amount && isNaN(Number(edit.amount))) {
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
      if (edit[k] && !isValidDateStr(edit[k])) {
        alert(`${k}는 YYYY-MM-DD 형식이어야 합니다.`);
        return;
      }
    }

    const next = rows.map((r) => (r.id === row.id ? { ...r, ...edit } : r));
    setRows(next);
    saveAll(next);
    setEdit(null);
    alert("저장되었습니다.");
  };

  const remove = () => {
    if (!confirm("이 고객을 삭제하시겠어요?")) return;
    const next = rows.filter((r) => r.id !== row.id);
    setRows(next);
    saveAll(next);
    nav("/customers");
  };

  /* ====== 상담내역 입력 ====== */
  const [memoInput, setMemoInput] = useState("");
  const addConsultMemo = (e) => {
    e.preventDefault();
    const text = memoInput.trim();
    if (!text) return;
    const entry = { ts: nowYmdHm(), text };
    const next = rows.map((r) =>
      r.id === row.id
        ? {
            ...r,
            consultLogs: [
              entry,
              ...(Array.isArray(r.consultLogs) ? r.consultLogs : []),
            ],
          }
        : r
    );
    setRows(next);
    saveAll(next);
    setMemoInput("");
  };

  /* ====== 스타일 (세로폭 더 축소, 가운데 정렬, 데이터/박스 테두리 제거) ====== */
  const page = {
    maxWidth: 1100,
    margin: "10px auto",
    padding: 10,
    fontSize: 13,
  };
  const header = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  };
  const title = {
    margin: 0,
    fontSize: 18,
    fontWeight: 800,
    textAlign: "center",
    flex: 1,
  };
  const label = {
    fontSize: 13,
    fontWeight: 800,
    letterSpacing: ".01em",
    textAlign: "center",
  };

  // 행 간격/컬럼 간격 더 줄이기
  const rowGrid = (cols = 6) => ({
    display: "grid",
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    columnGap: 12,
    rowGap: 8,
    alignItems: "center",
  });
  const cell = { display: "grid", gap: 0, justifyItems: "center" };

  // 값/입력: 테두리 제거, 세로 최소화, 가운데 정렬
  const valueBox = {
    padding: "3px 6px",
    border: "none",
    borderRadius: 0,
    height: 26,
    lineHeight: "26px",
    fontSize: 13,
    textAlign: "center",
    boxSizing: "border-box",
    background: "transparent",
  };
  const inputBox = {
    ...valueBox,
    lineHeight: "normal",
    height: 26,
    padding: "0 6px",
    outline: "none",
  };

  // 상담내역: 제목 숨김, 고정 높이 + 내부 스크롤, 왼쪽 정렬, 테두리 없음
  const boxWrap = { padding: 0, background: "transparent" }; // 외곽 테두리 제거
  const boxBody = {
    height: 400, // 고정 높이 → 내부 스크롤
    overflowY: "auto",
    padding: 3,
    border: "1px solid #e6e6e6ff",
    display: "flex",
    flexDirection: "column",
    background: "transparent",
    fontSize: "11px"
  };
  const memoItem = {
    padding: "0px 2px",
    lineHeight: 1.1,
    whiteSpace: "pre-wrap",
    textAlign: "left", // ← 왼쪽 정렬
  };
  const inputBarWrap = {
    marginTop: 6,
    padding: 0,
    display: "flex",
    gap: 6,
    alignItems: "center",
  }; // 테두리 없음
  const inputBar = {
    flex: 1,
    height: 28,
    borderRadius: 6,
    border: "1px solid #9c9c9cff",
    padding: "0 8px",
    outline: "none",
    textAlign: "left",
  };
  const btn = btnStyle;

  // 보기/수정 렌더러
  const renderField = (k, text, type, options) => {
    const v = (edit ? edit[k] : row[k]) ?? "";
    if (!edit) {
      return (
        <div style={cell}>
          <div style={label}>{text}</div>
          <div style={valueBox}>{String(v)}</div>
        </div>
      );
    }
    if (type === "select") {
      return (
        <div style={cell}>
          <div style={label}>{text}</div>
          <select
            value={v}
            onChange={onChange(k)}
            style={{ ...inputBox, border: "1px solid #e5e7eb" }}
          >
            {options.map((o, i) => (
              <option key={i} value={o}>
                {o === "" ? "선택" : o}
              </option>
            ))}
          </select>
        </div>
      );
    }
    return (
      <div style={cell}>
        <div style={label}>{text}</div>
        <input
          type={type || "text"}
          value={v}
          onChange={onChange(k)}
          style={{ ...inputBox, border: "1px solid #e5e7eb" }}
        />
      </div>
    );
  };

  return (
    <main style={page}>
      {/* 상단 타이틀 + 버튼 */}
      <div style={header}>
        <div style={{ width: 110 }} />
        <h1 style={title}>고객 상세</h1>
        <div
          style={{
            display: "flex",
            gap: 6,
            width: 110,
            justifyContent: "flex-end",
          }}
        >
          {edit ? (
            <>
              <button style={btn} onClick={cancelEdit}>
                취소
              </button>
              <button style={btn} onClick={saveEdit}>
                저장
              </button>
            </>
          ) : (
            <>
              <button style={btn} onClick={startEdit}>
                수정
              </button>
              <button style={btn} onClick={remove}>
                삭제
              </button>
            </>
          )}
        </div>
      </div>

      {/* 1행: 입력날짜, 이름, 연락처, 마켓, 주문번호, 생년월일, 성별 */}
      <section style={{ ...rowGrid(7), marginBottom: 5 }}>
        {renderField("inputDate", "입력날짜", "date")}
        {renderField("name", "이름")}
        {renderField("phone", "연락처")}
        {renderField("market", "마켓")}
        {renderField("orderNo", "주문번호")}
        {renderField("birth", "생년월일", "date")}
        {renderField("gender", "성별", "select", ["", "남", "여", "기타"])}
      </section>

      {/* 2행: 상담진행일(더 좁게), 상담사(더 좁게), 요청사항(더 넓게) */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "0.5fr 0.5fr 3fr", // ← 더 좁게/넓게
          columnGap: 12,
          rowGap: 8,
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        {renderField("consultDate", "상담진행일", "date")}
        {renderField("counselor", "상담사")}
        {renderField("requestNote", "요청사항")}
      </section>

      {/* 3행: 제품군, 모델명, 계약년수, 케어십형태, 금액, 판촉혜택, 지급방법 */}
      <section style={{ ...rowGrid(7), marginBottom: 5 }}>
        {renderField("productLine", "제품군")}
        {renderField("modelName", "모델명")}
        {renderField("years", "계약년수", "select", ["", "3", "4", "5", "6"])}
        {renderField("careShip", "케어십형태")}
        {renderField("amount", "금액")}
        {renderField("promoBenefit", "판촉혜택")}
        {renderField("payoutMethod", "지급방법")}
      </section>

      {/* 4행: 청약방식, BEST 승인일, BEST 요청일, 승인일, 배송완료일 */}
      <section style={{ ...rowGrid(5), marginBottom: 5 }}>
        {renderField("subscribeType", "청약방식")}
        {renderField("bestApprovedAt", "BEST승인일", "date")}
        {renderField("bestRequestedAt", "BEST요청일", "date")}
        {renderField("approvedAt", "승인일", "date")}
        {renderField("deliveredAt", "배송완료일", "date")}
      </section>

      {/* 상담내역 (제목 숨김, 고정높이 스크롤, 왼쪽 정렬) */}
      <section>
        <div style={boxWrap}>
          {/* 제목 의도적으로 숨김 */}
          <div style={{ display: "none" }}>상담내역</div>
          <div style={boxBody}>
            {Array.isArray(row.consultLogs) && row.consultLogs.length > 0 ? (
              row.consultLogs.map((m, idx) => (
                <div key={idx} style={memoItem}>
                  <div
                    style={{ fontSize: 11, color: "#475569", marginBottom: 1 }}
                  >
                    {m.ts}
                  </div>
                  <div>{m.text}</div>
                </div>
              ))
            ) : (
              <div style={{ color: "#94a3b8", textAlign: "left" }}></div>
            )}
          </div>
        </div>

        {/* 하단 입력바 (테두리 없음) */}
        <form onSubmit={addConsultMemo} style={inputBarWrap}>
          <input
            value={memoInput}
            onChange={(e) => setMemoInput(e.target.value)}
            placeholder="( 상담내역 적는 곳 )"
            style={inputBar}
          />
          <button type="submit" style={btn}>
            추가
          </button>
        </form>
      </section>
    </main>
  );
}

/* 공용 버튼 스타일 (콤팩트) */
const btnStyle = {
  padding: "3px 5px",
  borderRadius: 8,
  cursor: "pointer",
  fontSize: "12px",
  border:"1px"
};


