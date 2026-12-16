import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

const AdminApp = lazy(() => import("./AdminApp"));

function getAppPath() {
  const base = import.meta.env.BASE_URL || "/";
  const pathname = window.location.pathname;
  if (base !== "/" && pathname.startsWith(base)) {
    return `/${pathname.slice(base.length)}`;
  }
  return pathname;
}

const isAdminRoute = getAppPath().startsWith("/admin");

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isAdminRoute ? (
      <Suspense fallback={<div className="loadingShell">正在加载后台工作台…</div>}>
        <AdminApp />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
