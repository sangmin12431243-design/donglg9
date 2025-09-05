import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ProductLinesProvider } from "./context/ProductLinesContext.jsx";
import { ProductsProvider } from "./context/ProductsContext.jsx";
import { CustomersProvider } from "./context/CustomersContext.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <CustomersProvider>
        <ProductLinesProvider>
          <ProductsProvider>
            <App />
          </ProductsProvider>
        </ProductLinesProvider>
      </CustomersProvider>
    </BrowserRouter>
  </React.StrictMode>
);
