import { z } from "zod";

export const pointSchema = z.object({ x: z.number(), y: z.number() });

const studioFields = {
  exampleId: z.string().nullable(),
  points: z.array(pointSchema).max(4000),
  harmonics: z.number().min(1).max(256),
  speed: z.number().min(0.02).max(1.5),
  viewScale: z.number().min(0.4).max(2.4),
  trail: z.number().min(0).max(1),
  direction: z.union([z.literal(1), z.literal(-1)]),
  phase: z.number().min(0).max(1),
  smoothing: z.number().min(0).max(1),
  circleOpacity: z.number().min(0).max(1),
  lineWidth: z.number().min(0.5).max(8),
  palette: z.string(),
  order: z.enum(["magnitude", "frequency"]),
  samples: z.number().int().min(64).max(2048),
  showCircles: z.boolean(),
  showVectors: z.boolean(),
  showOriginal: z.boolean(),
  showReconstruction: z.boolean(),
  showSpectrum: z.boolean(),
  showParts: z.boolean(),
  follow: z.boolean(),
  loop: z.boolean(),
};

export const studioSchema = z.object({
  version: z.literal(2),
  ...studioFields,
});

/** Accepts a saved session from before the harmonic and trail defaults changed. */
export const storedStudioSchema = z.union([
  z.object({ version: z.literal(1), ...studioFields }),
  studioSchema,
]);

export type StudioSnapshot = z.infer<typeof studioSchema>;

export const favoritesSchema = z.object({
  version: z.literal(1),
  ids: z.array(z.string()),
});

export const waveSchema = z.object({
  version: z.literal(1),
  target: z.string(),
  harmonics: z.number(),
  oscillators: z.array(
    z.object({
      id: z.string(),
      amplitude: z.number(),
      frequency: z.number(),
      phase: z.number(),
      muted: z.boolean(),
    }),
  ),
});
