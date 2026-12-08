"use client";

import { create } from "zustand";
import { getExample } from "@/data/catalog";
import { PALETTE_NAMES } from "@/data/palettes";
import type { FrequencyOrder } from "@/engine/epicycles";
import type { Vec2 } from "@/engine/resample";
import { storedStudioSchema, studioSchema, type StudioSnapshot } from "@/schema/studio";
import type { z } from "zod";

const starter = getExample("star");
const CUSTOM_HARMONIC_FLOOR = 80;
const DEFAULT_TRAIL = 0.85;

type StoredStudio = z.infer<typeof storedStudioSchema>;

type StudioState = StudioSnapshot & {
  loadExample: (id: string) => void;
  setPoints: (points: Vec2[]) => void;
  patch: (partial: Partial<StudioSnapshot>) => void;
};

const initial: StudioSnapshot = {
  version: 2,
  exampleId: "star",
  points: starter?.create() ?? [],
  harmonics: starter?.harmonics ?? 48,
  speed: 0.18,
  viewScale: 1,
  trail: DEFAULT_TRAIL,
  direction: 1,
  phase: 0,
  smoothing: starter?.smoothing ?? 0,
  circleOpacity: 0.9,
  lineWidth: 2.5,
  palette: PALETTE_NAMES[0],
  order: "magnitude",
  samples: 512,
  showCircles: true,
  showVectors: true,
  showOriginal: false,
  showReconstruction: true,
  showSpectrum: true,
  showParts: false,
  follow: false,
  loop: true,
};

export const useStudio = create<StudioState>((set) => ({
  ...initial,
  loadExample: (id) => {
    const example = getExample(id);
    if (!example) return;
    set({
      exampleId: example.id,
      points: example.create(),
      harmonics: example.harmonics,
      smoothing: example.smoothing,
    });
  },
  setPoints: (points) =>
    set((state) => ({
      points,
      exampleId: null,
      harmonics: Math.min(state.samples, Math.max(state.harmonics, CUSTOM_HARMONIC_FLOOR)),
    })),
  patch: (partial) => set(partial),
}));

/** Raise a v1 session to the longer trail and the harmonic floor. Later saves keep the sliders. */
export function upgradeSnapshot(saved: StoredStudio): StudioSnapshot {
  if (saved.version === 2) return saved;
  const example = saved.exampleId ? getExample(saved.exampleId) : undefined;
  const floor = example ? example.harmonics : CUSTOM_HARMONIC_FLOOR;
  return {
    ...saved,
    version: 2,
    trail: DEFAULT_TRAIL,
    harmonics: Math.min(saved.samples, Math.max(saved.harmonics, floor)),
  };
}

export function snapshotOf(state: StudioState): StudioSnapshot {
  const snapshot: StudioSnapshot = {
    version: 2,
    exampleId: state.exampleId,
    points: state.points.slice(0, 4000),
    harmonics: state.harmonics,
    speed: state.speed,
    viewScale: state.viewScale,
    trail: state.trail,
    direction: state.direction,
    phase: state.phase,
    smoothing: state.smoothing,
    circleOpacity: state.circleOpacity,
    lineWidth: state.lineWidth,
    palette: state.palette,
    order: state.order,
    samples: state.samples,
    showCircles: state.showCircles,
    showVectors: state.showVectors,
    showOriginal: state.showOriginal,
    showReconstruction: state.showReconstruction,
    showSpectrum: state.showSpectrum,
    showParts: state.showParts,
    follow: state.follow,
    loop: state.loop,
  };
  return studioSchema.parse(snapshot);
}

export type { FrequencyOrder };
