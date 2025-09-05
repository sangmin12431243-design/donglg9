// src/context/ProductLinesContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';

const DEFAULT_PRODUCT_LINES = [/* ... */];

const ProductLinesContext = createContext(null);

export function ProductLinesProvider({ children }) {
  const [productLines, setProductLines] = useState(() => {
    const saved = localStorage.getItem('productLines');
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCT_LINES;
  });

  useEffect(() => {
    localStorage.setItem('productLines', JSON.stringify(productLines));
  }, [productLines]);

  return (
    <ProductLinesContext.Provider value={{ productLines, setProductLines }}>
      {children}
    </ProductLinesContext.Provider>
  );
}


export function useProductLines() {
  const ctx = useContext(ProductLinesContext);
  if (!ctx) {
    throw new Error('useProductLines must be used within ProductLinesProvider');
  }
  return ctx;
}
