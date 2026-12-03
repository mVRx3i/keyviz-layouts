import "./App.css";

import { Suspense, lazy, useEffect } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./components/theme-provider";
import { Toaster } from "./components/ui/sonner";
import { Visualization } from "./pages/visualization";
import { useTranslation } from 'react-i18next';
import { invoke } from "@tauri-apps/api/core";
import type { KeyboardLayout } from "./lib/keymaps";
import { useKeyStyle } from "./stores/key_style";

const Settings = lazy(() => import("./pages/settings"));

function App() {
  const { t } = useTranslation();

  useEffect(() => {
    invoke<string>("get_keyboard_layout")
      .then((layout) => useKeyStyle.getState().setKeyboardLayout(layout as KeyboardLayout))
      .catch((error) => console.error("Failed to load keyboard layout:", error));
  }, []);

  return (
    <HashRouter>
      <Suspense fallback={<div>{t('loading', 'Loading...')}</div>}>
        <Routes>
          <Route path="/" element={<Visualization />} />
          <Route path="/settings" element={
            <ThemeProvider>
              <Settings />
              <Toaster position="bottom-right" />
            </ThemeProvider>
          } />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}

export default App;
