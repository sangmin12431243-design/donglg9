// src/components/products/ProductTable.jsx
import ProductRow from './ProductRow';

export default function ProductTable({ products, onEdit, onDelete }) {
  const headCell = { textAlign: 'left', padding: 8, borderBottom: '1px solid #ddd' };

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th style={headCell}>제품군</th>
          <th style={headCell}>구분</th>
          <th style={headCell}>모델명</th>
          <th style={headCell}>케어십형태</th>
          <th style={headCell}>3년</th>
          <th style={headCell}>4년</th>
          <th style={headCell}>5년</th>
          <th style={headCell}>6년</th>
          <th style={{ ...headCell, textAlign: 'right' }}>작업</th>
        </tr>
      </thead>
      <tbody>
        {products.length === 0 ? (
          <tr>
            <td colSpan={9} style={{ padding: 12, color: '#666' }}>
              아직 등록된 상품이 없습니다. “상품 추가” 버튼으로 등록해 주세요.
            </td>
          </tr>
        ) : (
          products.map((p) => (
            <ProductRow key={p.id} product={p} onEdit={() => onEdit?.(p)} onDelete={() => onDelete?.(p.id)} />
          ))
        )}
      </tbody>
    </table>
  );
}
