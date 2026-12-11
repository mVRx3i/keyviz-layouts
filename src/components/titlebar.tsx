import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { NoticeDialog } from "@/components/notice-dialog";
import { cn } from "@/lib/utils";
import { useNoticesStore } from "@/stores/notices";

type ResizeDirection = Parameters<ReturnType<typeof getCurrentWindow>["startResizeDragging"]>[0];
type PendingAction = "minimize" | "quit";

// The settings window has no native border, so these thin strips give back the
// edges and corners to resize it.
const RESIZE_EDGES: { direction: ResizeDirection; className: string }[] = [
    { direction: "North", className: "top-0 left-2 right-2 h-[3px] cursor-n-resize" },
    { direction: "South", className: "bottom-0 left-2 right-2 h-[3px] cursor-s-resize" },
    { direction: "West", className: "left-0 top-2 bottom-2 w-[3px] cursor-w-resize" },
    { direction: "East", className: "right-0 top-2 bottom-2 w-[3px] cursor-e-resize" },
    { direction: "NorthWest", className: "top-0 left-0 size-2 cursor-nw-resize" },
    { direction: "NorthEast", className: "top-0 right-0 size-2 cursor-ne-resize" },
    { direction: "SouthWest", className: "bottom-0 left-0 size-2 cursor-sw-resize" },
    { direction: "SouthEast", className: "bottom-0 right-0 size-2 cursor-se-resize" },
];

export const WindowResizeHandles = () => {
    const window = getCurrentWindow();

    const startResize = (direction: ResizeDirection) => (event: React.MouseEvent) => {
        if (event.button !== 0) return;
        event.preventDefault();
        void window.startResizeDragging(direction);
    };

    return (
        <>
            {RESIZE_EDGES.map(({ direction, className }) => (
                <div
                    key={direction}
                    aria-hidden
                    onMouseDown={startResize(direction)}
                    className={cn("absolute z-50", className)}
                />
            ))}
        </>
    );
};

const runAction = (action: PendingAction) => {
    invoke(action === "minimize" ? "hide_settings_window" : "quit_app")
        .catch((error) => console.error(`Failed to ${action} the app:`, error));
};

export const TitleBar = () => {
    const { t } = useTranslation();
    const window = getCurrentWindow();
    const loadNotices = useNoticesStore((state) => state.load);
    const setHideMinimizeNotice = useNoticesStore((state) => state.setHideMinimizeNotice);
    const setHideQuitNotice = useNoticesStore((state) => state.setHideQuitNotice);
    const [pending, setPending] = useState<PendingAction | null>(null);

    useEffect(() => {
        loadNotices().catch((error) => console.error("Failed to load the notice preferences:", error));
    }, [loadNotices]);

    const startDrag = (event: React.MouseEvent) => {
        if (event.button !== 0) return;
        void window.startDragging();
    };

    // The notice flag is read from the store every time, so a change made in the
    // settings page takes effect without a restart.
    const request = (action: PendingAction) => async () => {
        try {
            await loadNotices();
        } catch (error) {
            console.error("Failed to load the notice preferences:", error);
        }
        const { hideMinimizeNotice, hideQuitNotice } = useNoticesStore.getState();
        const hidden = action === "minimize" ? hideMinimizeNotice : hideQuitNotice;
        if (hidden) {
            runAction(action);
            return;
        }
        setPending(action);
    };

    const confirm = async (dontShowAgain: boolean) => {
        if (!pending) return;
        const action = pending;
        setPending(null);
        try {
            if (dontShowAgain) {
                if (action === "minimize") await setHideMinimizeNotice(true);
                else await setHideQuitNotice(true);
            }
        } catch (error) {
            console.error("Failed to save the notice preference:", error);
        }
        runAction(action);
    };

    const minimizeLabel = t("minimizeToTray", "Minimize to tray");
    const quitLabel = t("quitApp", "Close the application");

    return (
        <>
            <div
                onMouseDown={startDrag}
                className="flex h-9 shrink-0 items-center px-2.5 select-none"
            >
                <div className="ml-auto flex items-center gap-0.5">
                    <button
                        type="button"
                        aria-label={minimizeLabel}
                        title={minimizeLabel}
                        onMouseDown={(event) => event.stopPropagation()}
                        onClick={request("minimize")}
                        className="flex h-7 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <Minus size={14} />
                    </button>
                    <button
                        type="button"
                        aria-label={quitLabel}
                        title={quitLabel}
                        onMouseDown={(event) => event.stopPropagation()}
                        onClick={request("quit")}
                        className="flex h-7 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/20 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>
            {pending === "minimize" && (
                <NoticeDialog
                    title={t("minimizeNoticeTitle", "The app stays in the tray")}
                    description={t("minimizeNoticeDescription", "The window hides in the tray. To open the settings again, click the tray icon and choose Settings.")}
                    confirmLabel={t("understood", "Got it")}
                    cancelLabel={t("cancel", "Cancel")}
                    dontShowAgainLabel={t("dontShowAgain", "Don't show again")}
                    onConfirm={confirm}
                    onCancel={() => setPending(null)}
                />
            )}
            {pending === "quit" && (
                <NoticeDialog
                    title={t("closeNoticeTitle", "Close Keyviz Layouts?")}
                    description={t("closeNoticeDescription", "The app closes completely. Your settings are not lost: they are saved before closing.")}
                    confirmLabel={t("quitApp", "Close the application")}
                    cancelLabel={t("cancel", "Cancel")}
                    dontShowAgainLabel={t("dontShowAgain", "Don't show again")}
                    confirmVariant="destructive"
                    onConfirm={confirm}
                    onCancel={() => setPending(null)}
                />
            )}
        </>
    );
};
