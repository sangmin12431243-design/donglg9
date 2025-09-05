// src/components/products/EditProductModal.jsx
import { useEffect, useRef, useState } from 'react';

const isNonNegInt = (v) => {
  if (v === '' || v === null || v === undefined) return false;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0;
};

export default function EditProductModal({ onClose, onSubmit, productLines, row }) {
  // row: { id, productLine, category, modelName, careShip, price3..6 }
  const [form, setForm] = useState({
    productLine: row.productLine || '',
    category: row.category || '',
    modelName: row.modelName || '',
    careShip: row.careShip || '',
    price3: row.price3 ?? 0,
    price4: row.price4 ?? 0,
    price5: row.price5 ?? 0,
    price6: row.price6 ?? 0,
  });
  const [errors, setErrors] = useState({});

  // 스타일 토큰
  const UI = {
    radius: 12,
    shadow: '0 12px 36px rgba(0,0,0,0.18)',
    color: {
      text: '#1f2937', sub: '#6b7280', border: '#e5e7eb', bg: '#ffffff',
      overlay: 'rgba(17,24,39,0.40)', primary: '#2563eb', primaryHover: '#1d4ed8',
      muted: '#f3f4f6', danger: '#ef4444',
    },
  };

  const fieldCol = { display: 'flex', flexDirection: 'column', gap: 6 };
  const label = { fontSize: 13, color: UI.color.text, fontWeight: 600 };
  const input = (hasErr) => ({
    width: '100%', padding: '10px 12px', borderRadius: 10,
    border: `1px solid ${hasErr ? UI.color.danger : UI.color.border}`,
    outline: 'none',
  });
  const errMsg = { color: UI.color.danger, fontSize: 12 };
  const btn = {
    height: 36, padding: '0 14px', borderRadius: 10, border: `1px solid ${UI.color.border}`,
    background: UI.color.bg, cursor: 'pointer'
  };
  const btnPrimary = { ...btn, background: UI.color.primary, color: '#fff', border: 'none' };

  const firstRef = useRef(null);
  useEffect(() => { firstRef.current?.focus(); }, []);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.productLine) e.productLine = '필수';
    if (!form.category.trim()) e.category = '필수';
    if (!form.modelName.trim()) e.modelName = '필수';
    if (!form.careShip.trim()) e.careShip = '필수';
    if (!isNonNegInt(form.price3)) e.price3 = '정수(0 이상)';
    if (!isNonNegInt(form.price4)) e.price4 = '정수(0 이상)';
    if (!isNonNegInt(form.price5)) e.price5 = '정수(0 이상)';
    if (!isNonNegInt(form.price6)) e.price6 = '정수(0 이상)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      id: row.id,
      productLine: form.productLine,
      category: form.category.trim(),
      modelName: form.modelName.trim(),
      careShip: form.careShip.trim(),
      price3: Number(form.price3),
      price4: Number(form.price4),
      price5: Number(form.price5),
      price6: Number(form.price6),
    });
  };

  const overlay = { position: 'fixed', inset: 0, background: UI.color.overlay, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 60 };
  const card    = { background: UI.color.bg, width: '100%', maxWidth: 720, borderRadius: UI.radius, boxShadow: UI.shadow, padding: 20 };
  const grid2   = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 };
  const grid5   = { display: 'grid', gridTemplateColumns: '1.6fr repeat(4, 1fr)', gap: 12, alignItems: 'center' };

  return (
    <div style={overlay} role="dialog" aria-modal="true" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form style={card} onSubmit={submit} onMouseDown={(e) => e.stopPropagation()}>
        <h2 style={{ margin: 0, fontSize: 20 }}>상품 수정</h2>
        <div style={{ fontSize: 12, color: UI.color.sub, marginBottom: 12 }}>모든 항목은 필수이며, 가격은 0 이상 정수입니다.</div>

        <div style={grid2}>
          <div style={fieldCol}>
            <label style={label}>제품군 *</label>
            <select ref={firstRef} value={form.productLine} onChange={update('productLine')} style={input(errors.productLine)}>
              <option value="" disabled>제품군 선택</option>
              {productLines?.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
            {errors.productLine && <span style={errMsg}>{errors.productLine}</span>}
          </div>
          <div style={fieldCol}>
            <label style={label}>구분 *</label>
            <input type="text" value={form.category} onChange={update('category')} style={input(errors.category)} />
            {errors.category && <span style={errMsg}>{errors.category}</span>}
          </div>
          <div style={fieldCol}>
            <label style={label}>모델명 *</label>
            <input type="text" value={form.modelName} onChange={update('modelName')} style={input(errors.modelName)} />
            {errors.modelName && <span style={errMsg}>{errors.modelName}</span>}
          </div>
          <div style={fieldCol}>
            <label style={label}>케어십형태 *</label>
            <input type="text" value={form.careShip} onChange={update('careShip')} style={input(errors.careShip)} />
            {errors.careShip && <span style={errMsg}>{errors.careShip}</span>}
          </div>
        </div>

        <div style={{ marginTop: 12, fontWeight: 700 }}>가격(0 이상 정수)</div>
        <div style={{ ...grid5, marginBottom: 12 }}>
          <input type="number" min="0" step="1" value={form.price3} onChange={update('price3')} style={input(errors.price3)} placeholder="3년" />
          <input type="number" min="0" step="1" value={form.price4} onChange={update('price4')} style={input(errors.price4)} placeholder="4년" />
          <input type="number" min="0" step="1" value={form.price5} onChange={update('price5')} style={input(errors.price5)} placeholder="5년" />
          <input type="number" min="0" step="1" value={form.price6} onChange={update('price6')} style={input(errors.price6)} placeholder="6년" />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" style={btn} onClick={onClose}>취소</button>
          <button type="submit" style={btnPrimary}>저장</button>
        </div>
      </form>
    </div>
  );
}
