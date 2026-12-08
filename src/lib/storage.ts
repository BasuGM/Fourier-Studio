import type { z } from "zod";

export function loadJson<S extends z.ZodType>(key: string, schema: S): z.infer<S> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return schema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const STORAGE_KEYS = {
  studio: "fourier-studio:v1",
  favorites: "fourier-studio:favorites:v1",
  waves: "fourier-studio:waves:v1",
};
