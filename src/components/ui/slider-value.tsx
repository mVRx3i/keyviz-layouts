import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface SliderValueProps {
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number;
    decimals?: number;
    suffix?: string;
    className?: string;
}

/**
 * Value shown next to a slider. A click turns it into a field, Enter or leaving
 * the field saves it, Escape cancels. Out-of-range values are clamped to the
 * slider range and snapped to its step.
 */
export const SliderValue = ({
    value,
    onChange,
    min,
    max,
    step = 1,
    decimals = 0,
    suffix = "",
    className,
}: SliderValueProps) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!editing) return;
        inputRef.current?.focus();
        inputRef.current?.select();
    }, [editing]);

    const commit = () => {
        const parsed = Number.parseFloat(draft.replace(",", "."));
        if (Number.isFinite(parsed)) {
            const clamped = Math.min(Math.max(parsed, min), max);
            const snapped = Math.round(clamped / step) * step;
            onChange(Number(snapped.toFixed(4)));
        }
        setEditing(false);
    };

    if (editing) {
        return <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    commit();
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    setEditing(false);
                }
            }}
            className={cn(
                "w-14 rounded border border-ring bg-background px-1 py-0.5 text-right font-mono text-sm tabular-nums text-foreground outline-none",
                className,
            )}
        />;
    }

    return <button
        type="button"
        onClick={() => {
            setDraft(String(Number(value.toFixed(decimals))));
            setEditing(true);
        }}
        title={`${min} – ${max}`}
        className={cn(
            "w-14 rounded px-1 text-right font-mono text-sm tabular-nums text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            className,
        )}
    >
        {value.toFixed(decimals)}{suffix}
    </button>;
};
