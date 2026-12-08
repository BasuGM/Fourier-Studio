"use client";

import { create } from "zustand";
import { getExample } from "@/data/catalog";
import { PALETTE_NAMES } from "@/data/palettes";
import type { FrequencyOrder } from "@/engine/epicycles";
import type { Vec2 } from "@/engine/resample";
import { studioSchema, type StudioSnapshot } from "@/schema/studio";

const starter = getExample("star");

type StudioState = StudioSnapshot & {
  loadExample: (id: string) => void;
  setPoints: (points: Vec2[]) => void;
  patch: (partial: Partial<StudioSnapshot>) => void;
};

const initial: StudioSnapshot = {
  version: 1,
  exampleId: "star",
  points: starter?.create() ?? [],
  harmonics: starter?.harmonics ?? 20,
  speed: 0.18,
  viewScale: 1,
  trail: 0.45,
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
  setPoints: (points) => set({ points, exampleId: null }),
  patch: (partial) => set(partial),
}));

export function snapshotOf(state: StudioState): StudioSnapshot {
  const snapshot: StudioSnapshot = {
    version: 1,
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
