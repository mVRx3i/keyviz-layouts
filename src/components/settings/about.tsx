import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item"
import { useAppVersion } from "@/hooks/use-app-version"
import {
    LICENSE_URL,
    REPO_URL,
    RELEASES_URL,
    checkForUpdate,
    clearStoredUpdate,
    compareVersions,
    getStoredUpdate,
    storeUpdate,
} from "@/lib/updates"
import { GithubIcon, LinkSquare02Icon, StarsIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { openUrl } from "@tauri-apps/plugin-opener"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { useTranslation } from 'react-i18next'

export const AboutPage = () => {
    const { t } = useTranslation()
    const version = useAppVersion()
    const [checking, setChecking] = useState(false);
    const [updateAvailable, setUpdateAvailable] = useState(false);

    useEffect(() => {
        if (!version) {
            return;
        }

        const storedUpdate = getStoredUpdate();
        setUpdateAvailable(
            storedUpdate !== null && compareVersions(storedUpdate.version, version) > 0,
        );
    }, [version]);

    const visitReleasePage = () => {
        openUrl(RELEASES_URL);
    }

    const checkForUpdates = async () => {
        if (!version || checking) {
            return;
        }

        setChecking(true);
        try {
            const latest = await checkForUpdate(version);

            if (latest) {
                storeUpdate(latest);
                setUpdateAvailable(true);
                toast.success(
                    t('newVersionAvailableVLatestVersion', 'New version available: v{{latestVersion}}', { latestVersion: latest.version }),
                    {
                        action: { label: t('view', 'View'), onClick: visitReleasePage }
                    }
                );
            } else {
                clearStoredUpdate();
                setUpdateAvailable(false);
                toast.info(t('youAreUsingTheLatestVersion', 'You are using the latest version.'));
            }
        } catch (error) {
            console.error("Failed to check for updates:", error);
            toast.error(t('failedToCheckForUpdates', 'Failed to check for updates.'));
        }
        setChecking(false);
    }

    return <div>
        <div className="py-6 flex flex-col items-center bg-linear-to-b from-secondary to-background">
            <img
                className="w-24 h-24"
                src="./logo.svg"
                alt={t('logo', 'logo')}
            />
            <h1 className="mt-4 mb-2 text-xl font-semibold">{t('keyviz', 'Keyviz Layouts')}</h1>
            <p className="text-center text-sm text-muted-foreground">
                v{version || "..."}<br />
                © 2026 Rahul Mula
            </p>
            <p className="mt-2 text-center text-xs text-muted-foreground">
                {t('unofficialFork', 'Unofficial fork of Keyviz')}
                <br />
                {t('modificationsCopyright', 'Modifications © 2026 mVRx3i')}
            </p>
        </div>

        <div className="mt-6 px-6 flex flex-col gap-4">
            <Item variant="muted">
                <ItemContent>
                    <ItemTitle>
                        <HugeiconsIcon icon={StarsIcon} size="1em" /> {t('checkForUpdates', 'Check for updates')}
                    </ItemTitle>
                </ItemContent>
                <ItemActions>
                    {
                        updateAvailable
                            ? <Button className="cursor-pointer" onClick={visitReleasePage}>{t('updateAvailable', 'Update Available')}</Button>
                            : <Button variant="outline" onClick={checkForUpdates} disabled={checking || !version}>{t('check', 'Check')}</Button>
                    }
                </ItemActions>
            </Item>

            <Item variant="muted">
                <ItemContent>
                    <ItemTitle>
                        <HugeiconsIcon icon={GithubIcon} size="1em" /> {t('openSource', 'Open Source')}
                    </ItemTitle>
                    <ItemDescription className="max-w-100">
                        {t('reviewTheSourceCodeOnGithubSponsorStar', 'Review the source code on GitHub, sponsor, star the project, or contribute to its development.')}
                    </ItemDescription>
                </ItemContent>
                <ItemActions>
                    <Button variant="outline" size="icon" onClick={() => openUrl(REPO_URL)} aria-label={t('openSource', 'Open Source')}>
                        <HugeiconsIcon icon={LinkSquare02Icon} />
                    </Button>
                </ItemActions>
            </Item>

            <Item variant="muted">
                <ItemContent>
                    <ItemTitle>
                        <HugeiconsIcon icon={LinkSquare02Icon} size="1em" /> {t('license', 'License')}
                    </ItemTitle>
                    <ItemDescription>
                        {t('licenseDescription', 'GNU General Public License v3.0')}
                    </ItemDescription>
                </ItemContent>
                <ItemActions>
                    <Button variant="outline" size="icon" onClick={() => openUrl(LICENSE_URL)} aria-label={t('license', 'License')}>
                        <HugeiconsIcon icon={LinkSquare02Icon} />
                    </Button>
                </ItemActions>
            </Item>
        </div>
    </div>
}
