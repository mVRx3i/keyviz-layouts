import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import { DEFAULT_FONT_FAMILY, FALLBACK_FONT_FAMILIES, fontStack } from "@/lib/fonts";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

interface FontPickerProps {
    value: string;
    onChange: (fontFamily: string) => void;
}

/**
 * Searchable font picker. The list comes from the system (enumerated by the
 * Rust side), so every font installed on the machine is available.
 */
export const FontPicker = ({ value, onChange }: FontPickerProps) => {
    const { t } = useTranslation();
    const [fontFamilies, setFontFamilies] = useState<string[]>(FALLBACK_FONT_FAMILIES);

    useEffect(() => {
        let cancelled = false;

        invoke<string[]>("list_font_families")
            .then((installedFonts) => {
                if (cancelled) return;
                setFontFamilies([...FALLBACK_FONT_FAMILIES, ...installedFonts]);
            })
            .catch((error) => {
                console.warn("Could not enumerate system fonts:", error);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const options = useMemo(
        () => Array.from(new Set(fontFamilies)).sort((left, right) => left.localeCompare(right)),
        [fontFamilies],
    );

    return (
        <Combobox
            items={options}
            value={value || null}
            onValueChange={(nextValue) => {
                onChange(typeof nextValue === "string" ? nextValue : DEFAULT_FONT_FAMILY);
            }}
        >
            <ComboboxInput
                className="w-64"
                placeholder={t('searchFont', 'Search fonts...')}
                showClear
            />
            <ComboboxContent>
                <ComboboxEmpty>{t('noFontsFound', 'No fonts found.')}</ComboboxEmpty>
                <ComboboxList>
                    {/* A function child draws the filtered list Base UI gives us. */}
                    {(fontFamily: string) => (
                        <ComboboxItem
                            key={fontFamily}
                            value={fontFamily}
                            style={{ fontFamily: fontStack(fontFamily) }}
                        >
                            {fontFamily}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
};
