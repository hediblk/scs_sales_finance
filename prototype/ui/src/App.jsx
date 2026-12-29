import { lazy } from "react";
import { AppProvider, useApp } from "./state.jsx";
import { PAGES } from "./nav.js";
import { Sidebar, Topbar } from "./components/Shell.jsx";
import { LoadBoundary } from "./components/LoadBoundary.jsx";
import { ErrorBox, Loading } from "./components/ui.jsx";
import DatasetPage from "./pages/DatasetPage.jsx";

const EntityDrawer = lazy(() => import("./components/EntityDrawer.jsx").then(m => ({ default: m.EntityDrawer })));
const PAGE_COMPONENTS = {
  dataset: DatasetPage,
  cleaning: lazy(() => import("./pages/CleaningPage.jsx")),
  gap: lazy(() => import("./pages/GapPage.jsx")),
  queue: lazy(() => import("./pages/QueuePage.jsx")),
  whatif: lazy(() => import("./pages/WhatIfPage.jsx")),
  accounts: lazy(() => import("./pages/AccountsPage.jsx")),
  ask: lazy(() => import("./pages/AskPage.jsx")),
  log: lazy(() => import("./pages/LogPage.jsx")),
};

function Shell() {
  const { meta, labels, error, retry, route, go, entityId } = useApp();
  const page = PAGES.find((p) => p.key === route.key) ?? PAGES[0];
  const Page = PAGE_COMPONENTS[page.page];

  return (
    <div className="app">
      <Sidebar pages={PAGES} active={page.key} onSelect={(k) => go(k)} />
      <main className="main">
        <Topbar page={page} labels={labels} />
        <div className="content">
          {error && <ErrorBox error={error} onRetry={retry} />}
          {!meta && !error && <Loading what="Loading the data" />}
          {meta && Page && (
            <LoadBoundary key={page.key} label={`Loading ${page.label}`}>
              <Page params={route.params} />
            </LoadBoundary>
          )}
        </div>
      </main>
      {entityId && (
        <LoadBoundary key={entityId} label="Loading details">
          <EntityDrawer />
        </LoadBoundary>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider pages={PAGES}>
      <Shell />
    </AppProvider>
  );
}
