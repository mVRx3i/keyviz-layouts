import "./App.css";

import { Suspense, lazy, useEffect } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./components/theme-provider";
import { Toaster } from "./components/ui/sonner";
import { Visualization } from "./pages/visualization";
import { useTranslation } from 'react-i18next';
import { invoke } from "@tauri-apps/api/core";
import { getVersion } from "@tauri-apps/api/app";
import { getCurrentWindow } from "@tauri-apps/api/window";
import type { KeyboardLayout } from "./lib/keymaps";
import { checkForUpdate, clearStoredUpdate, hasCheckedVersion, markCheckedVersion, storeUpdate } from "./lib/updates";
import { useKeyStyle } from "./stores/key_style";

const Settings = lazy(() => import("./pages/settings"));

function App() {
  const { t } = useTranslation();

  useEffect(() => {
    invoke<string>("get_keyboard_layout")
      .then((layout) => useKeyStyle.getState().setKeyboardLayout(layout as KeyboardLayout))
      .catch((error) => console.error("Failed to load keyboard layout:", error));
  }, []);

  useEffect(() => {
    let cancelled = false;

    const checkForUpdatesOnFirstLaunch = async () => {
      try {
        if (getCurrentWindow().label !== "main") {
          return;
        }

        const version = await getVersion();
        if (cancelled || hasCheckedVersion(version)) {
          return;
        }

        const latest = await checkForUpdate(version);
        if (cancelled) {
          return;
        }

        if (latest) {
          storeUpdate(latest);
        } else {
          clearStoredUpdate();
        }

        markCheckedVersion(version);
      } catch (error) {
        // Network/API failures are retried on the next launch.
        console.warn("Could not check for updates:", error);
      }
    };

    void checkForUpdatesOnFirstLaunch();

    return () => {
      cancelled = true;
    };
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
