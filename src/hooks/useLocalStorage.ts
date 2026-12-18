"use client"

import {useSyncExternalStore, useCallback} from "react";

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener("local-storage", callback);

    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener("local-storage", callback);
    };
}

export function setLocalStorageItem(key: string, value: string) {
    localStorage.setItem(key, value);
    window.dispatchEvent(new Event("local-storage"));
}

export function useLocalStorage(key: string, fallback: string) {
    const getSnapshot = useCallback(() => {
        return localStorage.getItem(key);
    }, [key]);

    const getFallbackSnapshot = useCallback(() => {
        return fallback;
    }, [fallback]);

    return useSyncExternalStore(subscribe, getSnapshot, getFallbackSnapshot);

}