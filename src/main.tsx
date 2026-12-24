import React, { Suspense, lazy, useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { getAppPath, subscribeNavigation } from "./navigation";
import "./styles.css";

const AdminApp = lazy(() => import("./AdminApp"));
const UniverseApp = lazy(() => import("./UniverseApp"));

function RootRouter() {
  const [appPath, setAppPath] = useState(() => getAppPath());

  useEffect(() => {
    return subscribeNavigation(() => {
      setAppPath(getAppPath());
    });
  }, []);

  if (appPath.startsWith("/admin")) {
    return (
      <Suspense fallback={<div className="loadingShell">正在加载后台工作台…</div>}>
        <AdminApp />
      </Suspense>
    );
  }

  if (appPath.startsWith("/universe")) {
    return (
      <Suspense fallback={<div className="loadingShell">正在进入粤翠轩宇宙…</div>}>
        <UniverseApp />
      </Suspense>
    );
  }

  return <App />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RootRouter />
  </React.StrictMode>,
);
