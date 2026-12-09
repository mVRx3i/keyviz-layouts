import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const DEFAULT_ACCENT_PRIMARY = "#6648ad";
export const DEFAULT_ACCENT_SECONDARY = "#7fe1d1";

interface UiState {
    compactDescriptions: boolean;
    setCompactDescriptions: (compactDescriptions: boolean) => void;
    advancedColors: boolean;
    setAdvancedColors: (advancedColors: boolean) => void;
    accentPrimary: string;
    accentSecondary: string;
    setAccentColors: (colors: { primary?: string; secondary?: string }) => void;
    openSections: Record<string, boolean>;
    setSectionOpen: (id: string, open: boolean) => void;
}

export const useUiStore = create<UiState>()(
    persist(
        (set) => ({
            compactDescriptions: false,
            setCompactDescriptions: (compactDescriptions) => set({ compactDescriptions }),
            advancedColors: false,
            setAdvancedColors: (advancedColors) => set({ advancedColors }),
            accentPrimary: DEFAULT_ACCENT_PRIMARY,
            accentSecondary: DEFAULT_ACCENT_SECONDARY,
            setAccentColors: ({ primary, secondary }) => set((state) => ({
                accentPrimary: primary ?? state.accentPrimary,
                accentSecondary: secondary ?? state.accentSecondary,
            })),
            openSections: {},
            setSectionOpen: (id, open) => set((state) => ({
                openSections: { ...state.openSections, [id]: open },
            })),
        }),
        {
            name: "keyviz:settings-preferences",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                compactDescriptions: state.compactDescriptions,
                advancedColors: state.advancedColors,
                accentPrimary: state.accentPrimary,
                accentSecondary: state.accentSecondary,
                openSections: state.openSections,
            }),
        },
    ),
);
