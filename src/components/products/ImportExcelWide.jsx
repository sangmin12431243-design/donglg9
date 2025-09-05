// src/components/products/ImportExcelWide.jsx
import * as XLSX from "xlsx";

const HEADERS = ["제품군","구분","모델명","케어십형태","3년","4년","5년","6년"];

// 0 이상 정수
const isNonNegInt = (v) => Number.isInteger(v) && v >= 0;

// 빈칸/공백은 null, 숫자가 아니면 null, 숫자면 정수로 반환
const toIntOrNull = (raw) => {
  const s = String(raw ?? "").trim();
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) && Number.isInteger(n) ? n : null;
};

export default function ImportExcelWide({
  onRows,
  onError,
  dedupe = false,
  existingRows = [],
}) {
  const emitError = (msg) => (onError ? onError(msg) : alert(msg));

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: "" }); // [{col:val,...}]
      if (!rows.length) {
        emitError("시트가 비어 있습니다.");
        e.target.value = "";
        return;
      }

      // 헤더 검증(모든 컬럼 필수)
      const first = rows[0] || {};
      const has = (k) => Object.keys(first).includes(k);
      const ok = HEADERS.every(has);
      if (!ok) {
        emitError(
          "엑셀 헤더를 정확히 다음과 같이 맞춰주세요:\n" + HEADERS.join(" | ")
        );
        e.target.value = "";
        return;
      }

      // 파싱 + 행 단위 검증(모든 항목 필수, 가격은 0 이상 정수)
      const out = [];
      const invalidRows = [];

      rows.forEach((r, idx) => {
        const productLine = String(r["제품군"] ?? "").trim();
        const category    = String(r["구분"] ?? "").trim();
        const modelName   = String(r["모델명"] ?? "").trim();
        const careShip    = String(r["케어십형태"] ?? "").trim();

        const price3 = toIntOrNull(r["3년"]);
        const price4 = toIntOrNull(r["4년"]);
        const price5 = toIntOrNull(r["5년"]);
        const price6 = toIntOrNull(r["6년"]);

        const rowOk =
          productLine && category && modelName && careShip &&
          price3 !== null && price4 !== null && price5 !== null && price6 !== null &&
          isNonNegInt(price3) && isNonNegInt(price4) && isNonNegInt(price5) && isNonNegInt(price6);

        if (!rowOk) {
          invalidRows.push(idx + 2); // 1행이 헤더이므로 +2
          return;
        }

        out.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          productLine,
          category,
          modelName,
          careShip,
          price3,
          price4,
          price5,
          price6,
        });
      });

      if (invalidRows.length) {
        emitError(
          `다음 행에 누락/형식 오류가 있습니다: ${invalidRows.join(
            ", "
          )}\n모든 항목은 필수이며 가격은 0 이상의 정수여야 합니다.`
        );
        e.target.value = "";
        return;
      }

      // 중복 제거(옵션): 제품군|구분|모델명|케어십형태 기준
      let result = out;
      if (dedupe) {
        const key = (r) =>
          [r.productLine, r.category, r.modelName, r.careShip].join("|");
        const seen = new Set(existingRows.map(key));
        result = out.filter((r) => !seen.has(key(r)));
      }

      if (!result.length) {
        emitError("추가할 유효한 행이 없습니다.");
        e.target.value = "";
        return;
      }

      onRows(result);
    } catch (err) {
      emitError(`업로드 처리 중 오류가 발생했습니다.`);
    } finally {
      e.target.value = ""; // 같은 파일 재업로드 허용
    }
  };

  const btn = {
    display: "inline-block",
    padding: "8px 12px",
    border: "1px solid #e5e7eb",
    borderRadius: 8,
    background: "#fff",
    cursor: "pointer",
  };

  return (
    <label style={btn} title="엑셀 업로드">
      엑셀 업로드
      <input
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFile}
        style={{ display: "none" }}
      />
    </label>
  );
}
