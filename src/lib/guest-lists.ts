import { useMemo, useSyncExternalStore } from "react";
import api from "@/lib/api";
import { hasSession } from "@/lib/auth";

const SAVED_KEY = "stayaweigh:saved-hotels:v1";
const RECENT_KEY = "stayaweigh:recent-hotels:v1";
const CHANGE_EVENT = "stayaweigh:hotel-lists-changed";

const read = (key: string) => {
  try {
    const value = localStorage.getItem(key);
    const ids: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
};

const snapshot = (key: string) => {
  try { return localStorage.getItem(key) ?? "[]"; } catch { return "[]"; }
};

const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
};

const save = (key: string, ids: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Private browsing or a full storage quota should not block browsing.
  }
};

// Signed-in guests keep saved stays on their account, so they follow them to other devices.
// This browser's list stays the working copy (instant, works offline); the account is updated behind it.
let pushTimer: number | undefined;
const pushSaved = () => {
  if (!hasSession()) return;
  window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => {
    api.put("/saved_hotels", { hotel_ids: read(SAVED_KEY) }).catch(() => undefined);
  }, 400);
};

/** After sign-in: merge the account's saved stays with this browser's, and store the result on both. */
export const syncSavedHotels = async () => {
  if (!hasSession()) return;
  try {
    const { data } = await api.get<{ hotel_ids: string[] }>("/saved_hotels");
    const merged = [...new Set([...read(SAVED_KEY), ...data.hotel_ids])];
    save(SAVED_KEY, merged);
    if (merged.length !== data.hotel_ids.length) await api.put("/saved_hotels", { hotel_ids: merged });
  } catch {
    // Saved stays still work locally.
  }
};

export const useHotelIds = (key: "saved" | "recent" = "saved") => {
  const storageKey = key === "saved" ? SAVED_KEY : RECENT_KEY;
  const raw = useSyncExternalStore(subscribe, () => snapshot(storageKey), () => "[]");
  return useMemo(() => {
    try {
      const ids: unknown = JSON.parse(raw);
      return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
    } catch { return []; }
  }, [raw]);
};

export const toggleSavedHotel = (id: string) => {
  const saved = read(SAVED_KEY);
  save(SAVED_KEY, saved.includes(id) ? saved.filter((item) => item !== id) : [id, ...saved]);
  pushSaved();
};

export const clearSavedHotels = () => {
  save(SAVED_KEY, []);
  pushSaved();
};

export const trackHotelView = (id: string) => {
  save(RECENT_KEY, [id, ...read(RECENT_KEY).filter((item) => item !== id)].slice(0, 8));
};
