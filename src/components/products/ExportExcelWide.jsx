// src/components/products/ExportExcelWide.jsx
import * as XLSX from "xlsx";

const HEADERS = [
  "제품군",
  "구분",
  "모델명",
  "케어십형태",
  "3년",
  "4년",
  "5년",
  "6년",
];

// 0 포함한 정수 허용
const isNonNegInt = (v) => Number.isInteger(Number(v)) && Number(v) >= 0;

// 엑셀로 내보낼 때: 0은 0으로, 그 외 null/undefined는 ''로
const numOrBlank = (v) => (v === 0 ? 0 : v ?? "");

export default function ExportExcelWide({
  products, // (필수) 행 배열
  filename = `products_${new Date().toISOString().slice(0, 10)}.xlsx`,
  requireAllFields = true, // (선택) 필수값 검증 후에만 다운로드
  onError, // (선택) 에러 콜백
}) {
  const emitError = (msg) => (onError ? onError(msg) : alert(msg));

  const buildAoA = () => {
    const aoa = [HEADERS];
    for (const p of products) {
      aoa.push([
        p.productLine ?? "",
        p.category ?? "",
        p.modelName ?? "",
        p.careShip ?? "",
        numOrBlank(p.price3),
        numOrBlank(p.price4),
        numOrBlank(p.price5),
        numOrBlank(p.price6),
      ]);
    }
    return aoa;
  };

  const autosize = (ws) => {
    const cols = HEADERS.length;
    const max = Array(cols).fill(0);
    const range = XLSX.utils.decode_range(ws["!ref"]);
    for (let C = 0; C < cols; C++) {
      for (let R = range.s.r; R <= range.e.r; R++) {
        const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
        const v = cell ? String(cell.v ?? "") : "";
        max[C] = Math.max(max[C], v.length);
      }
    }
    ws["!cols"] = max.map((w) => ({ wch: Math.min(Math.max(w + 2, 8), 32) }));
  };

  const validate = () => {
    if (!requireAllFields) return true;
    const bad = [];
    products.forEach((p, i) => {
      const ok =
        p.productLine &&
        p.category &&
        p.modelName &&
        p.careShip &&
        isNonNegInt(p.price3) &&
        isNonNegInt(p.price4) &&
        isNonNegInt(p.price5) &&
        isNonNegInt(p.price6);
      if (!ok) bad.push(i + 1);
    });
    if (bad.length) {
      emitError(
        `다음 행에 누락/형식 오류가 있어 다운로드를 중단합니다: ${bad.join(
          ", "
        )}`
      );
      return false;
    }
    return true;
  };

  const download = () => {
    if (!products?.length) {
      emitError("내보낼 데이터가 없습니다.");
      return;
    }
    if (!validate()) return;

    const aoa = buildAoA();
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    autosize(ws);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "상품");
    XLSX.writeFile(wb, filename);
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
    <button type="button" style={btn} onClick={download} title="엑셀 다운로드">
      엑셀 다운로드
    </button>
  );
}
