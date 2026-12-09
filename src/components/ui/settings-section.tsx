import type { ReactNode } from "react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

type SettingsSectionProps = {
    id: string;
    title: string;
    defaultOpen?: boolean;
    children: ReactNode;
    className?: string;
};

export const SettingsSection = ({ id, title, defaultOpen = true, children, className }: SettingsSectionProps) => {
    const savedOpen = useUiStore((state) => state.openSections[id]);
    const setSectionOpen = useUiStore((state) => state.setSectionOpen);
    const open = savedOpen ?? defaultOpen;

    return (
        <Collapsible open={open} onOpenChange={(next) => setSectionOpen(id, next)}>
            <CollapsibleTrigger className="group/section flex w-full items-center gap-x-2 rounded-sm py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent-primary" />
                <h2 className="text-sm font-medium text-accent-secondary">{title}</h2>
                <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size="0.9em"
                    className={cn("text-muted-foreground transition-transform duration-200", open && "rotate-180")}
                />
            </CollapsibleTrigger>
            <CollapsibleContent className={cn("flex flex-col gap-y-4 pt-3", className)}>
                {children}
            </CollapsibleContent>
        </Collapsible>
    );
};
