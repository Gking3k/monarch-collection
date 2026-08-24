import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import CartProvider from "./context/CartContext";

import storeConfig from "./config/storeConfig";

import "./index.css";

const root =
  document.documentElement;

root.style.setProperty(
  "--background",
  storeConfig.branding.backgroundColor
);

root.style.setProperty(
  "--surface",
  storeConfig.branding.surfaceColor
);

root.style.setProperty(
  "--dark",
  storeConfig.branding.primaryColor
);

root.style.setProperty(
  "--muted",
  storeConfig.branding.mutedColor
);

root.style.setProperty(
  "--text",
  storeConfig.branding.textColor
);

document.title =
  storeConfig.seo.title;

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <CartProvider>
      <App />
    </CartProvider>
  </React.StrictMode>
);