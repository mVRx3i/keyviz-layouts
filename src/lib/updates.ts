export const REPO = "mVRx3i/keyviz-layouts";
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases/latest`;
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;

const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const CHECKED_VERSION_PREFIX = "keyviz:update-checked:";
const AVAILABLE_UPDATE_KEY = "keyviz:update-available";

export interface LatestRelease {
    version: string;
    url: string;
    name?: string;
}

interface GitHubRelease {
    tag_name?: unknown;
    html_url?: unknown;
    name?: unknown;
}

function safeStorage(): Storage | null {
    try {
        return typeof window === "undefined" ? null : window.localStorage;
    } catch {
        return null;
    }
}

function parseVersion(version: string): number[] {
    return version.split(".").map((part) => {
        const match = part.match(/^\d+/);
        return match ? Number(match[0]) : 0;
    });
}

/**
 * Compares two numeric versions. Returns a positive number when `left` is
 * newer than `right`, a negative number when it is older, and zero when they
 * are equivalent.
 */
export function compareVersions(left: string, right: string): number {
    const leftParts = parseVersion(left);
    const rightParts = parseVersion(right);
    const length = Math.max(leftParts.length, rightParts.length);

    for (let index = 0; index < length; index += 1) {
        const difference = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);
        if (difference !== 0) {
            return difference;
        }
    }

    return 0;
}

export function normalizeVersion(tagName: string): string {
    return tagName.trim().replace(/^v/i, "");
}

export async function fetchLatestRelease(): Promise<LatestRelease | null> {
    const response = await fetch(LATEST_RELEASE_API, {
        cache: "no-store",
        headers: {
            Accept: "application/vnd.github+json",
        },
    });

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(`GitHub API responded with ${response.status}`);
    }

    const data = (await response.json()) as GitHubRelease;

    if (typeof data.tag_name !== "string" || data.tag_name.trim() === "") {
        return null;
    }

    return {
        version: normalizeVersion(data.tag_name),
        url: typeof data.html_url === "string" ? data.html_url : RELEASES_URL,
        name: typeof data.name === "string" ? data.name : undefined,
    };
}

/**
 * Returns the latest release only when it is newer than the installed version.
 * A missing release (404) is treated as "no update available".
 */
export async function checkForUpdate(currentVersion: string): Promise<LatestRelease | null> {
    const latest = await fetchLatestRelease();

    if (!latest || compareVersions(latest.version, currentVersion) <= 0) {
        return null;
    }

    return latest;
}

export function getStoredUpdate(): LatestRelease | null {
    const storage = safeStorage();
    if (!storage) {
        return null;
    }

    try {
        const rawValue = storage.getItem(AVAILABLE_UPDATE_KEY);
        if (!rawValue) {
            return null;
        }

        const parsed = JSON.parse(rawValue) as Partial<LatestRelease>;
        if (typeof parsed.version !== "string" || parsed.version.trim() === "") {
            return null;
        }

        return {
            version: parsed.version,
            url: typeof parsed.url === "string" ? parsed.url : RELEASES_URL,
            name: typeof parsed.name === "string" ? parsed.name : undefined,
        };
    } catch {
        return null;
    }
}

export function storeUpdate(update: LatestRelease): void {
    const storage = safeStorage();
    if (!storage) {
        return;
    }

    try {
        storage.setItem(AVAILABLE_UPDATE_KEY, JSON.stringify(update));
    } catch {
        // Storage can be unavailable in restricted webviews; the manual check
        // still works, so failing to persist is not fatal.
    }
}

export function clearStoredUpdate(): void {
    const storage = safeStorage();
    if (!storage) {
        return;
    }

    try {
        storage.removeItem(AVAILABLE_UPDATE_KEY);
    } catch {
        // Ignore storage failures.
    }
}

export function hasCheckedVersion(version: string): boolean {
    const storage = safeStorage();
    if (!storage || !version) {
        return false;
    }

    try {
        return storage.getItem(`${CHECKED_VERSION_PREFIX}${version}`) === "1";
    } catch {
        return false;
    }
}

export function markCheckedVersion(version: string): void {
    const storage = safeStorage();
    if (!storage || !version) {
        return;
    }

    try {
        storage.setItem(`${CHECKED_VERSION_PREFIX}${version}`, "1");
    } catch {
        // Ignore storage failures.
    }
}
