import { useEffect, useState } from "react";

import { AboutPage, AppearanceSettings, GeneralSettings, KeycapSettings, MouseSettings } from "@/components/settings";
import { TitleBar, WindowResizeHandles } from "@/components/titlebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SidebarItem } from "@/components/ui/sidebar-item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAppVersion } from "@/hooks/use-app-version";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui";
import { ComputerIcon, InformationSquareIcon, KeyboardIcon, Mouse09Icon, PanelLeftCloseIcon, PanelLeftOpenIcon, Settings03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from 'react-i18next'

const sideBar = [
    { titleKey: "application", fallback: "Application", icon: Settings03Icon },
    { titleKey: "screen", fallback: "Screen", icon: ComputerIcon },
    { titleKey: "keycaps", fallback: "Keys", icon: KeyboardIcon },
    { titleKey: "mouse", fallback: "Mouse", icon: Mouse09Icon },
]

const TABS = [...sideBar.map(item => item.titleKey), "about"];
const ACTIVE_TAB_KEY = "keyviz:settings-tab";
const SIDEBAR_COLLAPSED_KEY = "keyviz:settings-sidebar-collapsed";

const Settings = () => {
    const { t } = useTranslation()
    const version = useAppVersion()
    const [activeTab, setActiveTab] = useState(() => {
        const saved = localStorage.getItem(ACTIVE_TAB_KEY);
        return saved && TABS.includes(saved) ? saved : "application";
    });
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true");

    useEffect(() => {
        localStorage.setItem(ACTIVE_TAB_KEY, activeTab);
    }, [activeTab]);

    useEffect(() => {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed));
    }, [collapsed]);

    const advancedColors = useUiStore(state => state.advancedColors);
    const accentPrimary = useUiStore(state => state.accentPrimary);
    const accentSecondary = useUiStore(state => state.accentSecondary);

    useEffect(() => {
        const root = document.documentElement;
        if (advancedColors) {
            root.style.setProperty("--accent-primary", accentPrimary);
            root.style.setProperty("--accent-secondary", accentSecondary);
        } else {
            root.style.removeProperty("--accent-primary");
            root.style.removeProperty("--accent-secondary");
        }
    }, [advancedColors, accentPrimary, accentSecondary]);

    const sidebarToggleLabel = collapsed
        ? t('expandSidebar', 'Expand sidebar')
        : t('collapseSidebar', 'Collapse sidebar');

    return (
        <div className="relative flex h-screen w-screen flex-col overflow-hidden rounded-xl border border-border bg-background">
            <TitleBar />
            <div className="flex min-h-0 flex-1 overflow-hidden">
                <div className={cn(
                    "p-2 flex flex-col gap-y-1 rounded-xl transition-[width] duration-200 ease-out",
                    collapsed ? "w-16" : "w-44"
                )}>
                    <div className={cn(
                        "flex items-center gap-x-2",
                        collapsed ? "justify-center m-2" : "m-2 mb-2"
                    )}>
                        <img src="./logo.svg" alt={t('logo', 'logo')} className="w-8 h-8 shrink-0" />
                        {!collapsed && (
                            <div className="flex flex-col gap-y-0.5 min-w-0">
                                <h1 className="text-sm font-semibold truncate">{t('keyviz', 'Keyviz Layouts')}</h1>
                                <p className="text-xs text-gray-400">v{version || "..."}</p>
                            </div>
                        )}
                    </div>
                    {
                        sideBar.map((item) => (
                            <SidebarItem
                                key={item.titleKey}
                                item={{ title: t(item.titleKey, item.fallback), icon: item.icon }}
                                isActive={activeTab === item.titleKey}
                                collapsed={collapsed}
                                onClick={() => setActiveTab(item.titleKey)}
                            />
                        ))
                    }
                    <div className="mt-auto flex gap-2 items-center">
                        <SidebarItem
                            item={{ title: t('about', 'About'), icon: InformationSquareIcon }}
                            isActive={activeTab === "about"}
                            collapsed={collapsed}
                            onClick={() => setActiveTab("about")}
                        />
                    </div>
                </div>
                <div className="relative flex items-stretch">
                    <Separator orientation="vertical" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                        <Tooltip>
                            <TooltipTrigger
                                type="button"
                                onClick={() => setCollapsed((value) => !value)}
                                aria-label={sidebarToggleLabel}
                                className="flex h-7 w-7 items-center justify-center rounded-md border bg-background text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <HugeiconsIcon
                                    icon={collapsed ? PanelLeftCloseIcon : PanelLeftOpenIcon}
                                    size="0.9em"
                                />
                            </TooltipTrigger>
                            <TooltipContent side="right" sideOffset={8}>{sidebarToggleLabel}</TooltipContent>
                        </Tooltip>
                    </div>
                </div>
                <ScrollArea className="flex-1 relative">
                    <div className="@container mx-auto w-full max-w-[760px]">
                        {activeTab === "application" && <GeneralSettings />}
                        {activeTab === "screen" && <AppearanceSettings />}
                        {activeTab === "keycaps" && <KeycapSettings />}
                        {activeTab === "mouse" && <MouseSettings />}
                        {activeTab === "about" && <AboutPage />}
                    </div>
                </ScrollArea>
            </div>
            <WindowResizeHandles />
        </div>
    )
}

export default Settings;
