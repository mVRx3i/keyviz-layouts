import { useEffect, useId, useRef, useState } from "react";

// Base UI buttons do not take a ref, so the dialog focuses the confirm button
// through its container.

import { Button } from "@/components/ui/button";

type NoticeDialogProps = {
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel: string;
    dontShowAgainLabel: string;
    confirmVariant?: "default" | "destructive";
    onConfirm: (dontShowAgain: boolean) => void;
    onCancel: () => void;
};

export const NoticeDialog = ({
    title,
    description,
    confirmLabel,
    cancelLabel,
    dontShowAgainLabel,
    confirmVariant = "default",
    onConfirm,
    onCancel,
}: NoticeDialogProps) => {
    const titleId = useId();
    const descriptionId = useId();
    const [dontShowAgain, setDontShowAgain] = useState(false);
    const dialogRef = useRef<HTMLDivElement>(null);
    const cancelRef = useRef(onCancel);
    cancelRef.current = onCancel;

    useEffect(() => {
        dialogRef.current
            ?.querySelector<HTMLButtonElement>("[data-slot=button]:last-of-type")
            ?.focus();
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                cancelRef.current();
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, []);

    return (
        <div
            className="absolute inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onCancel();
            }}
        >
            <div
                ref={dialogRef}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                className="flex w-full max-w-[340px] flex-col gap-y-3 rounded-lg border border-border bg-background p-4 shadow-lg"
            >
                <h2 id={titleId} className="text-sm font-semibold">{title}</h2>
                <p id={descriptionId} className="text-xs leading-relaxed text-muted-foreground">{description}</p>
                <label className="flex w-fit cursor-pointer items-center gap-x-2 text-xs select-none">
                    <input
                        type="checkbox"
                        checked={dontShowAgain}
                        onChange={(event) => setDontShowAgain(event.target.checked)}
                        className="size-3.5 accent-[var(--accent-primary,var(--primary))]"
                    />
                    {dontShowAgainLabel}
                </label>
                <div className="flex items-center justify-end gap-x-2">
                    <Button variant="ghost" size="sm" onClick={onCancel}>
                        {cancelLabel}
                    </Button>
                    <Button
                        variant={confirmVariant}
                        size="sm"
                        onClick={() => onConfirm(dontShowAgain)}
                    >
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
};
