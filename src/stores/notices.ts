import { invoke } from "@tauri-apps/api/core";
import { create } from "zustand";

type NoticePreferences = {
    hide_minimize_notice: boolean;
    hide_quit_notice: boolean;
};

interface NoticesState {
    hideMinimizeNotice: boolean;
    hideQuitNotice: boolean;
    loaded: boolean;
    load: () => Promise<void>;
    setHideMinimizeNotice: (hidden: boolean) => Promise<void>;
    setHideQuitNotice: (hidden: boolean) => Promise<void>;
    resetNotices: () => Promise<void>;
}

// The "do not show again" flags live in store.json through Rust commands, so
// they are saved before the app exits.
export const useNoticesStore = create<NoticesState>()((set) => ({
    hideMinimizeNotice: false,
    hideQuitNotice: false,
    loaded: false,
    load: async () => {
        const preferences = await invoke<NoticePreferences>("get_notice_preferences");
        set({
            hideMinimizeNotice: preferences.hide_minimize_notice,
            hideQuitNotice: preferences.hide_quit_notice,
            loaded: true,
        });
    },
    setHideMinimizeNotice: async (hidden) => {
        await invoke("set_notice_preference", { notice: "minimize", hidden });
        set({ hideMinimizeNotice: hidden });
    },
    setHideQuitNotice: async (hidden) => {
        await invoke("set_notice_preference", { notice: "quit", hidden });
        set({ hideQuitNotice: hidden });
    },
    resetNotices: async () => {
        await invoke("reset_notice_preferences");
        set({ hideMinimizeNotice: false, hideQuitNotice: false });
    },
}));
