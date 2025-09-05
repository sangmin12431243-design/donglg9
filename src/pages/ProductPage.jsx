import { useEffect, useState } from "react";
import ProductTable from "../components/products/ProductTable";
import AddProductModal from "../components/products/AddProductModal";
import { useProductLines } from "../context/ProductLinesContext";
import ImportExcelWide from "../components/products/ImportExcelWide";
import ExportExcelWide from "../components/products/ExportExcelWide";
import EditProductModal from "../components/products/EditProductModal";
import { useProducts } from "../context/ProductsContext";

export default function ProductPage() {
  const { products, setProducts } = useProducts();
  const [openAdd, setOpenAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const { productLines } = useProductLines();

  const handleAdd = (newItem) => {
    const { productLine, category, modelName, careShipEntries } = newItem;
    const entries =
      careShipEntries && careShipEntries.length
        ? careShipEntries
        : [{ name: "" }];
    const rows = entries.map((cs) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productLine,
      category,
      modelName,
      careShip: cs.name || "",
      price3: cs.price3,
      price4: cs.price4,
      price5: cs.price5,
      price6: cs.price6,
    }));
    setProducts((prev) => [...prev, ...rows]);
    setOpenAdd(false);
  };

  const handleImportRows = (rows) => {
    setProducts((prev) => [...prev, ...rows]);
  };

  const handleEdit = (row) => setEditing(row);
  const handleUpdate = (updated) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditing(null);
  };
  const handleDelete = (id) => {
    if (!confirm("해당 행을 삭제할까요?")) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  useEffect(() => {
    /* (선택) 과거 구조 마이그레이션 유지 시 여기에… */
  }, []);

  return (
    <main style={{ padding: 16 }}>
      <h1>상품 목록</h1>
      <div style={{ display: "flex", gap: 8, margin: "12px 0" }}>
        <button onClick={() => setOpenAdd(true)}>상품 추가</button>
        <ImportExcelWide
          onRows={handleImportRows}
          dedupe={true}
          existingRows={products}
        />
        <ExportExcelWide
          products={products}
          filename={`products_${new Date().toISOString().slice(0, 10)}.xlsx`}
          requireAllFields={true}
        />
      </div>

      <ProductTable
        products={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {openAdd && (
        <AddProductModal
          onClose={() => setOpenAdd(false)}
          onSubmit={handleAdd}
          productLines={productLines}
        />
      )}

      {editing && (
        <EditProductModal
          onClose={() => setEditing(null)}
          onSubmit={handleUpdate}
          productLines={productLines}
          row={editing}
        />
      )}
    </main>
  );
}
