import { cn } from "@/lib/utils";
import { HugeiconsIcon, IconSvgElement } from "@hugeicons/react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type SidebarItemProps = {
    item: { title: string; icon: IconSvgElement };
    isActive: boolean;
    collapsed?: boolean;
    onClick?: () => void;
    className?: string;
};

export const SidebarItem = ({ item, isActive, collapsed = false, onClick, className }: SidebarItemProps) => {
    const classes = cn(
        "p-2 w-full flex items-center gap-x-2 text-sm text-muted-foreground hover:bg-primary/10 rounded-md transition-colors cursor-pointer",
        collapsed && "justify-center",
        isActive && "text-sidebar-foreground bg-sidebar",
        className
    );

    const content = (
        <>
            <HugeiconsIcon icon={item.icon} size="1.1em" strokeWidth={isActive ? 2.5 : 2} className="text-accent-primary" />
            {!collapsed && <span>{item.title}</span>}
        </>
    );

    if (collapsed) {
        return (
            <Tooltip>
                <TooltipTrigger
                    type="button"
                    onClick={onClick}
                    aria-label={item.title}
                    className={classes}
                >
                    {content}
                </TooltipTrigger>
                <TooltipContent side="right">{item.title}</TooltipContent>
            </Tooltip>
        );
    }

    return (
        <button type="button" onClick={onClick} className={classes}>
            {content}
        </button>
    );
};
