import { getVersion } from "@tauri-apps/api/app";
import { useEffect, useState } from "react";

/**
 * Reads the version from the Tauri bundle so the UI never has to keep a
 * hardcoded copy of the version in sync with tauri.conf.json.
 */
export function useAppVersion(): string {
    const [version, setVersion] = useState("");

    useEffect(() => {
        let cancelled = false;

        getVersion()
            .then((nextVersion) => {
                if (!cancelled) {
                    setVersion(nextVersion);
                }
            })
            .catch((error) => {
                console.error("Failed to read app version:", error);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return version;
}
