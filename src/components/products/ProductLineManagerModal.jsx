// src/components/products/ProductLineManagerModal.jsx
import { useMemo, useState } from 'react';

export default function ProductLineManagerModal({ onClose, productLines, setProductLines }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const normalized = useMemo(
    () => productLines.map((v) => v.trim()),
    [productLines]
  );

  const addLine = (e) => {
    e.preventDefault();
    const name = input.trim();
    if (!name) {
      setError('이름을 입력하세요.');
      return;
    }
    if (normalized.includes(name)) {
      setError('이미 존재합니다.');
      return;
    }
    setProductLines((prev) => [...prev, name]);
    setInput('');
    setError('');
  };

  const removeLine = (name) => {
    setProductLines((prev) => prev.filter((v) => v !== name));
  };

  const overlay = {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
  };
  const card = {
    background: '#fff', width: '100%', maxWidth: 520, borderRadius: 8,
    padding: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
  };

  return (
    <div style={overlay} role="dialog" aria-modal="true">
      <div style={card}>
        <h2 style={{ marginTop: 0 }}>제품군 설정</h2>

        <form onSubmit={addLine} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input
            type="text"
            value={input}
            onChange={(e) => { setInput(e.target.value); setError(''); }}
            placeholder="추가할 제품군 이름 입력"
            style={{ flex: 1 }}
          />
          <button type="submit">추가</button>
        </form>
        {error && <div style={{ color: 'crimson', marginBottom: 8 }}>{error}</div>}

        <div style={{ maxHeight: 280, overflowY: 'auto', border: '1px solid #eee', borderRadius: 6 }}>
          {productLines.length === 0 ? (
            <div style={{ padding: 12, color: '#666' }}>등록된 제품군이 없습니다.</div>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {productLines.map((name) => (
                <li
                  key={name}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '8px 12px', borderTop: '1px solid #f0f0f0'
                  }}
                >
                  <span>{name}</span>
                  <button type="button" onClick={() => removeLine(name)}>삭제</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" onClick={onClose}>닫기</button>
        </div>
      </div>
    </div>
  );
}
