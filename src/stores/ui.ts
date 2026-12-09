import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface UiState {
    compactDescriptions: boolean;
    setCompactDescriptions: (compactDescriptions: boolean) => void;
}

export const useUiStore = create<UiState>()(
    persist(
        (set) => ({
            compactDescriptions: false,
            setCompactDescriptions: (compactDescriptions) => set({ compactDescriptions }),
        }),
        {
            name: "keyviz:settings-preferences",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ compactDescriptions: state.compactDescriptions }),
        },
    ),
);
