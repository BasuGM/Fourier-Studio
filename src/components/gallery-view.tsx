"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { CATEGORIES, EXAMPLES, randomExample, type Example } from "@/data/catalog";
import { analyzePath } from "@/engine/epicycles";
import { loadJson, saveJson, STORAGE_KEYS } from "@/lib/storage";
import { favoritesSchema } from "@/schema/studio";
import { Button } from "./ui/button";

const emptyFavorites: string[] = [];
let favoriteIds = emptyFavorites;
let favoritesLoaded = false;
const favoriteListeners = new Set<() => void>();

function readFavorites() {
  if (!favoritesLoaded && typeof window !== "undefined") {
    favoritesLoaded = true;
    favoriteIds = loadJson(STORAGE_KEYS.favorites, favoritesSchema)?.ids ?? emptyFavorites;
  }
  return favoriteIds;
}

function writeFavorites(ids: string[]) {
  favoriteIds = ids;
  saveJson(STORAGE_KEYS.favorites, { version: 1, ids });
  favoriteListeners.forEach((listener) => listener());
}

function useFavorites() {
  return useSyncExternalStore(
    (listener) => {
      favoriteListeners.add(listener);
      return () => favoriteListeners.delete(listener);
    },
    readFavorites,
    () => emptyFavorites,
  );
}

export function GalleryView() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [onlyFav, setOnlyFav] = useState(false);
  const favorites = useFavorites();

  const items = useMemo(() => {
    return EXAMPLES.filter((example) => {
      const text = `${example.name} ${example.summary} ${example.concepts.join(" ")}`.toLowerCase();
      const matchesQuery = text.includes(query.trim().toLowerCase());
      const matchesCategory = category === "All" || example.category === category;
      const matchesFav = !onlyFav || favorites.includes(example.id);
      return matchesQuery && matchesCategory && matchesFav;
    });
  }, [query, category, onlyFav, favorites]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search examples" aria-label="Search examples" className="h-11 min-w-48 flex-1 rounded-2xl border border-line px-3 text-sm" />
        <Button size="sm" variant="secondary" onClick={() => {
          const example = randomExample();
          router.push(`/studio/?example=${example.id}&harmonics=${example.harmonics}`);
        }}>Random</Button>
        <Button size="sm" variant={onlyFav ? "primary" : "secondary"} onClick={() => setOnlyFav((value) => !value)}>Favorites</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {["All", ...CATEGORIES].map((item) => (
          <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full px-3 py-1.5 text-sm ${category === item ? "bg-blue text-white" : "bg-white text-muted"}`}>
            {item}
          </button>
        ))}
      </div>
      {items.length === 0 ? <p className="text-sm text-muted">No examples match that search.</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((example) => (
          <article key={example.id} className="panel overflow-hidden">
            <Preview example={example} />
            <div className="grid gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">{example.category}</p>
                  <h2 className="text-lg font-semibold">{example.name}</h2>
                </div>
                <button
                  type="button"
                  aria-label={favorites.includes(example.id) ? "Remove favorite" : "Save favorite"}
                  onClick={() => writeFavorites(favorites.includes(example.id) ? favorites.filter((id) => id !== example.id) : [...favorites, example.id])}
                  className="text-sm text-coral"
                >
                  {favorites.includes(example.id) ? "Saved" : "Save"}
                </button>
              </div>
              <p className="text-sm leading-6 text-muted">{example.summary}</p>
              <p className="text-xs text-muted">{example.concepts.join(" · ")}</p>
              <Link href={`/studio/?example=${example.id}&harmonics=${example.harmonics}`} className="text-sm font-medium text-blue">Open in Studio</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Preview({ example }: { example: Example }) {
  const path = useMemo(() => {
    return analyzePath(example.create(), {
      samples: 256,
      smoothing: example.smoothing,
      harmonics: Math.min(example.harmonics, 30),
      order: "magnitude",
    }).reconstructed;
  }, [example]);
  const points = path.map((point) => `${Math.round(80 + point.x * 58)},${Math.round(70 - point.y * 58)}`).join(" ");
  return (
    <svg viewBox="0 0 160 140" className="h-36 w-full bg-[#f8fafc]" role="img" aria-label={`${example.name} preview`}>
      <polyline fill="none" stroke="#f97360" strokeWidth="2.5" points={points} />
    </svg>
  );
}
