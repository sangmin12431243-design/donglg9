import { Link } from 'react-router-dom';

export default function UniqueValuesHub() {
  const card = { border: '1px solid #eee', borderRadius: 10, padding: 16 };
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 };
  return (
    <main style={{ padding: 16 }}>
      <h1>중복 없는 목록</h1>
      <p style={{ color: '#555' }}>아래에서 보고 싶은 항목을 선택하세요.</p>
      <div style={grid}>
        <div style={card}><Link to="/unique/productLine">제품군</Link></div>
        <div style={card}><Link to="/unique/category">구분</Link></div>
        <div style={card}><Link to="/unique/careShip">케어십 형태</Link></div>
      </div>
    </main>
  );
}