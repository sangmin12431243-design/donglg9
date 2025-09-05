// src/components/products/AddProductModal.jsx
import { useEffect, useRef, useState } from 'react';

const MAX_CARESHIPS = 5;

// ✅ 0 포함한 정수 허용(음수 불가)
const isNonNegInt = (v) => {
  if (v === '' || v === null || v === undefined) return false;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0;
};

export default function AddProductModal({ onClose, onSubmit, productLines }) {
  const [form, setForm] = useState({
    productLine: '',
    category: '',
    modelName: '',
    careShips: [{ name: '', price3: '', price4: '', price5: '', price6: '' }],
  });
  const [errors, setErrors] = useState({});

  // ===== 스타일 토큰 =====
  const UI = {
    radius: 12,
    shadow: '0 12px 36px rgba(0,0,0,0.18)',
    gap: 12,
    color: {
      text: '#1f2937', sub: '#6b7280', border: '#e5e7eb', bg: '#ffffff',
      overlay: 'rgba(17,24,39,0.40)', primary: '#2563eb', primaryHover: '#1d4ed8',
      muted: '#f3f4f6', danger: '#ef4444', dangerHover: '#dc2626',
    },
  };

  const update = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const updateCareShip = (idx, key, value) => {
    setForm((prev) => {
      const next = [...prev.careShips];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, careShips: next };
    });
  };

  const addCareShipField = () => {
    setForm((prev) => {
      if (prev.careShips.length >= MAX_CARESHIPS) return prev;
      return {
        ...prev,
        careShips: [...prev.careShips, { name: '', price3: '', price4: '', price5: '', price6: '' }],
      };
    });
  };

  const removeCareShipField = (idx) => {
    setForm((prev) => {
      const next = prev.careShips.filter((_, i) => i !== idx);
      return { ...prev, careShips: next.length ? next : [{ name: '', price3: '', price4: '', price5: '', price6: '' }] };
    });
  };

  // ===== 검증 로직(0 허용) =====
  const validate = () => {
    const errs = {};
    if (!form.productLine) errs.productLine = '필수입니다.';
    if (!form.category.trim()) errs.category = '필수입니다.';
    if (!form.modelName.trim()) errs.modelName = '필수입니다.';

    const csErrs = form.careShips.map((c) => {
      const e = {};
      if (!String(c.name).trim()) e.name = '필수입니다.';
      if (!isNonNegInt(c.price3)) e.price3 = '정수(0 이상) 입력';
      if (!isNonNegInt(c.price4)) e.price4 = '정수(0 이상) 입력';
      if (!isNonNegInt(c.price5)) e.price5 = '정수(0 이상) 입력';
      if (!isNonNegInt(c.price6)) e.price6 = '정수(0 이상) 입력';
      return e;
    });

    if (csErrs.some((e) => Object.keys(e).length)) errs.careShips = csErrs;

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // 중복 케어십 제거
    const seen = new Set();
    const deduped = form.careShips.reduce((acc, c) => {
      const name = String(c.name).trim();
      if (seen.has(name)) return acc;
      seen.add(name);
      acc.push({
        name,
        price3: Number(c.price3), // 0도 그대로 저장
        price4: Number(c.price4),
        price5: Number(c.price5),
        price6: Number(c.price6),
      });
      return acc;
    }, []);

    onSubmit({
      productLine: form.productLine,
      category: form.category.trim(),
      modelName: form.modelName.trim(),
      careShipEntries: deduped,
    });
  };

  // 접근성/UX
  const firstInputRef = useRef(null);
  useEffect(() => { firstInputRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const noOptions = !productLines || productLines.length === 0;

  // ===== 공통 스타일 =====
  const overlayStyle = { position: 'fixed', inset: 0, background: UI.color.overlay, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 };
  const cardStyle = { background: UI.color.bg, width: '100%', maxWidth: 820, borderRadius: UI.radius, boxShadow: UI.shadow, padding: 20 };
  const titleRow = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 };
  const titleStyle = { fontSize: 22, fontWeight: 700, color: UI.color.text, margin: 0 };
  const hint = { fontSize: 12, color: UI.color.sub };

  const label = { fontSize: 13, color: UI.color.text, marginBottom: 6, fontWeight: 600 };
  const input = (hasError) => ({
    width: '100%', padding: '10px 12px', borderRadius: 10,
    border: `1px solid ${hasError ? UI.color.danger : UI.color.border}`,
    outline: 'none',
  });
  const fieldCol = { display: 'flex', flexDirection: 'column', gap: 6 };
  const errMsg = { color: UI.color.danger, fontSize: 12 };

  const btn = { height: 36, padding: '0 14px', borderRadius: 10, border: `1px solid ${UI.color.border}`, background: UI.color.bg, cursor: 'pointer' };
  const btnPrimary = { ...btn, background: UI.color.primary, color: '#fff', border: 'none' };
  const btnDanger = { ...btn, background: UI.color.danger, color: '#fff', border: 'none' };
  const hover = (style, hoverStyle) => ({
    ...style,
    transition: 'background .15s, border-color .15s, transform .02s',
    onMouseEnter: (e) => Object.assign(e.currentTarget.style, hoverStyle),
    onMouseLeave: (e) => Object.assign(e.currentTarget.style, style),
    onMouseDown: (e) => (e.currentTarget.style.transform = 'scale(0.98)'),
    onMouseUp: (e) => (e.currentTarget.style.transform = 'scale(1)'),
  });

  const gridHeader = { display: 'grid', gridTemplateColumns: '1.6fr repeat(4, 1fr) 64px', gap: 12, padding: '8px 0', color: UI.color.sub, fontSize: 12, borderBottom: `1px solid ${UI.color.border}` };
  const gridRow = { display: 'grid', gridTemplateColumns: '1.6fr repeat(4, 1fr) 64px', gap: 12, alignItems: 'center' };

  return (
    <div style={overlayStyle} role="dialog" aria-modal="true" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form style={cardStyle} onSubmit={handleSubmit} onMouseDown={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div style={titleRow}>
          <h2 style={titleStyle}>상품 추가</h2>
          <button type="button" {...hover(btn, { background: UI.color.muted })} onClick={onClose}>닫기</button>
        </div>
        <div style={{ marginBottom: 14, ...hint }}>모든 항목은 필수입니다. 가격은 0 이상 정수 입력 가능합니다.</div>

        {/* 상단 필드 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12, marginBottom: 16 }}>
          <div style={fieldCol}>
            <label style={label}>제품군 *</label>
            <select
              ref={firstInputRef}
              value={form.productLine}
              onChange={update('productLine')}
              required
              disabled={noOptions}
              style={input(errors.productLine)}
            >
              <option value="" disabled>{noOptions ? '제품군을 먼저 설정하세요' : '제품군을 선택하세요'}</option>
              {productLines?.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
            {errors.productLine && <span style={errMsg}>{errors.productLine}</span>}
          </div>

          <div style={fieldCol}>
            <label style={label}>구분 *</label>
            <input
              type="text"
              value={form.category}
              onChange={update('category')}
              placeholder="예: 건조기 / 렌탈 / 일시불 등"
              required
              style={input(errors.category)}
            />
            {errors.category && <span style={errMsg}>{errors.category}</span>}
          </div>

          <div style={fieldCol}>
            <label style={label}>모델명 *</label>
            <input
              type="text"
              value={form.modelName}
              onChange={update('modelName')}
              placeholder="예: RD20WSQ.AKOR"
              required
              style={input(errors.modelName)}
            />
            {errors.modelName && <span style={errMsg}>{errors.modelName}</span>}
          </div>
        </div>

        {/* 케어십 옵션 + 가격 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontWeight: 700, color: UI.color.text }}>케어십 옵션 및 가격(3·4·5·6년) *</div>
          <button type="button" {...hover(btn, { background: UI.color.muted })} onClick={addCareShipField} disabled={form.careShips.length >= MAX_CARESHIPS}>옵션 추가</button>
        </div>

        <div style={gridHeader}>
          <div>케어십 형태</div><div>3년</div><div>4년</div><div>5년</div><div>6년</div><div>삭제</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10, marginBottom: 16 }}>
          {form.careShips.map((cs, idx) => {
            const e = (errors.careShips && errors.careShips[idx]) || {};
            return (
              <div key={idx} style={gridRow}>
                <input
                  type="text"
                  placeholder='예: "라이트 6개월"'
                  value={cs.name}
                  onChange={(ev) => updateCareShip(idx, 'name', ev.target.value)}
                  required
                  style={input(e.name)}
                />
                {(['price3','price4','price5','price6']).map((k) => (
                  <input
                    key={k}
                    type="number"
                    min="0"          // ✅ 0 허용
                    step="1"
                    placeholder="숫자"
                    value={cs[k]}
                    onChange={(ev) => updateCareShip(idx, k, ev.target.value)}
                    required
                    style={input(e[k])}
                  />
                ))}
                <button type="button" {...hover(btnDanger, { background: UI.color.dangerHover })} onClick={() => removeCareShipField(idx)}>삭제</button>

                {(e.name || e.price3 || e.price4 || e.price5 || e.price6) && (
                  <div style={{ gridColumn: '1 / -2', color: UI.color.danger, fontSize: 12 }}>
                    {e.name && '형태 '} {e.price3 && '3년 '} {e.price4 && '4년 '} {e.price5 && '5년 '} {e.price6 && '6년 '} 항목 확인
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 액션 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" {...hover(btn, { background: UI.color.muted })} onClick={onClose}>취소</button>
          <button type="submit" {...hover(btnPrimary, { background: UI.color.primaryHover })} disabled={noOptions}>저장</button>
        </div>
      </form>
    </div>
  );
}
