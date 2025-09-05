// src/pages/ProductLineSettingsPage.jsx
import { useMemo, useState } from 'react';
import { useProductLines } from '../context/ProductLinesContext';

export default function ProductLineSettingsPage() {
  const { productLines, setProductLines } = useProductLines();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const normalized = useMemo(
    () => productLines.map((v) => v.trim()),
    [productLines]
  );

  const addLine = (e) => {
    e.preventDefault();
    const name = input.trim();
    if (!name) return setError('이름을 입력하세요.');
    if (normalized.includes(name)) return setError('이미 존재합니다.');
    setProductLines((prev) => [...prev, name]);
    setInput('');
    setError('');
  };

  const removeLine = (name) => {
    setProductLines((prev) => prev.filter((v) => v !== name));
  };

  return (
    <main style={{ padding: 16 }}>
      <h1>제품군 설정</h1>

      <form onSubmit={addLine} style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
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

      <div style={{ maxWidth: 520, border: '1px solid #eee', borderRadius: 6 }}>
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
    </main>
  );
}
