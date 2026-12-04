import React from "react";
import ReactDOM from "react-dom/client";

// 顺序很重要：先加载组件库样式，再加载宿主污染样式，
// 这样才能真实模拟「宿主覆盖组件库」的场景。
import "react-file-mng/index.css";
import "./host.css";
import "./host-pollution.css";

import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
