import { joinStrokes } from "@/engine/join";
import {
  archimedeanSpiral,
  astroid,
  butterfly,
  cardioid,
  circle,
  dragon,
  ellipse,
  epitrochoid,
  goldenSpiral,
  heart,
  hilbert,
  hypotrochoid,
  infinity,
  kochSnowflake,
  leaf,
  lissajous,
  regularPolygon,
  rose,
  starPolygon,
  superellipse,
  trefoil,
} from "@/engine/paths";
import type { Vec2 } from "@/engine/resample";
import { textToPath } from "./glyphs";
import {
  airplane,
  bicycle,
  bird,
  boat,
  bulb,
  cat,
  dolphin,
  eiffel,
  elephant,
  fish,
  guitar,
  hourglass,
  indiaOutline,
  mountain,
  profile,
  rocket,
  singleLinePortrait,
  snail,
  stylizedWorld,
  taj,
  teapot,
  umbrella,
} from "./silhouettes";

export type ExampleCategory = "Geometry" | "Nature" | "Objects" | "Places" | "Math" | "Letters";

export type Example = {
  id: string;
  name: string;
  category: ExampleCategory;
  summary: string;
  concepts: string[];
  featured?: boolean;
  harmonics: number;
  smoothing: number;
  create: () => Vec2[];
};

function entry(
  partial: Omit<Example, "harmonics" | "smoothing"> & { harmonics?: number; smoothing?: number },
): Example {
  return { harmonics: 24, smoothing: 0.15, ...partial };
}

export const EXAMPLES: Example[] = [
  entry({ id: "circle", name: "Circle", category: "Geometry", summary: "One rotating circle is enough.", concepts: ["epicycles", "one frequency"], featured: true, harmonics: 1, smoothing: 0, create: () => circle() }),
  entry({ id: "ellipse", name: "Ellipse", category: "Geometry", summary: "Two frequencies in perpendicular directions.", concepts: ["epicycles"], harmonics: 2, smoothing: 0, create: () => ellipse() }),
  entry({ id: "triangle", name: "Triangle", category: "Geometry", summary: "Corners need a long tail of harmonics.", concepts: ["sharp edges"], harmonics: 16, smoothing: 0, create: () => regularPolygon(3) }),
  entry({ id: "square", name: "Square", category: "Geometry", summary: "Odd harmonics build the flat sides and corners.", concepts: ["harmonics", "sharp edges"], featured: true, harmonics: 20, smoothing: 0, create: () => regularPolygon(4) }),
  entry({ id: "pentagon", name: "Pentagon", category: "Geometry", summary: "Five equal sides, one closed path.", concepts: ["polygons"], harmonics: 18, smoothing: 0, create: () => regularPolygon(5) }),
  entry({ id: "hexagon", name: "Hexagon", category: "Geometry", summary: "A circle's cousin with flat faces.", concepts: ["polygons"], harmonics: 18, smoothing: 0, create: () => regularPolygon(6) }),
  entry({ id: "star", name: "Five-pointed star", category: "Geometry", summary: "The points appear as more circles join in.", concepts: ["epicycles", "sharp edges"], featured: true, harmonics: 28, smoothing: 0, create: () => starPolygon(5, 0.4) }),
  entry({ id: "infinity", name: "Infinity", category: "Geometry", summary: "A lemniscate, drawn by a handful of circles.", concepts: ["parametric curves"], featured: true, harmonics: 8, smoothing: 0, create: () => infinity() }),
  entry({ id: "heart", name: "Heart", category: "Nature", summary: "A familiar curve with a soft top and a point.", concepts: ["parametric curves"], harmonics: 16, smoothing: 0, create: () => heart() }),
  entry({ id: "butterfly", name: "Butterfly", category: "Nature", summary: "A classic polar curve with lively wings.", concepts: ["parametric curves"], featured: true, harmonics: 40, smoothing: 0, create: () => butterfly() }),
  entry({ id: "flower", name: "Flower", category: "Nature", summary: "A rose curve with six petals.", concepts: ["rose curves"], harmonics: 14, smoothing: 0, create: () => rose(6) }),
  entry({ id: "leaf", name: "Leaf", category: "Nature", summary: "A single petal, closed into a loop.", concepts: ["polar curves"], harmonics: 10, smoothing: 0.05, create: () => leaf() }),
  entry({ id: "fish", name: "Fish", category: "Nature", summary: "A simple side-view silhouette.", concepts: ["drawings"], harmonics: 30, smoothing: 0.25, create: fish }),
  entry({ id: "dolphin", name: "Dolphin", category: "Nature", summary: "A leaping outline.", concepts: ["drawings"], harmonics: 32, smoothing: 0.3, create: dolphin }),
  entry({ id: "cat", name: "Cat", category: "Nature", summary: "Ears and a curled back.", concepts: ["drawings"], harmonics: 36, smoothing: 0.2, create: cat }),
  entry({ id: "elephant", name: "Elephant", category: "Nature", summary: "A trunk and a rounded back.", concepts: ["drawings"], harmonics: 40, smoothing: 0.25, create: elephant }),
  entry({ id: "bird", name: "Bird", category: "Nature", summary: "Wings spread in one stroke.", concepts: ["drawings"], harmonics: 28, smoothing: 0.25, create: bird }),
  entry({ id: "snail", name: "Snail", category: "Nature", summary: "A shell joined to a body. The join is part of the path.", concepts: ["joined paths"], harmonics: 36, smoothing: 0.15, create: snail }),
  entry({ id: "mountain", name: "Mountains", category: "Nature", summary: "Peaks are sharp, so they ask for more harmonics.", concepts: ["sharp edges"], harmonics: 40, smoothing: 0.05, create: mountain }),
  entry({ id: "bicycle", name: "Bicycle", category: "Objects", summary: "Two wheels and a frame, joined into one loop.", concepts: ["joined paths"], harmonics: 48, smoothing: 0.05, create: bicycle }),
  entry({ id: "rocket", name: "Rocket", category: "Objects", summary: "A narrow body and fins.", concepts: ["drawings"], harmonics: 30, smoothing: 0.1, create: rocket }),
  entry({ id: "airplane", name: "Airplane", category: "Objects", summary: "Wings, tail, and fuselage in one outline.", concepts: ["drawings"], harmonics: 40, smoothing: 0.12, create: airplane }),
  entry({ id: "guitar", name: "Guitar", category: "Objects", summary: "Body plus neck, connected for the circles.", concepts: ["joined paths"], harmonics: 36, smoothing: 0.12, create: guitar }),
  entry({ id: "bulb", name: "Light bulb", category: "Objects", summary: "Glass and a small base.", concepts: ["joined paths"], harmonics: 28, smoothing: 0.1, create: bulb }),
  entry({ id: "umbrella", name: "Umbrella", category: "Objects", summary: "A canopy over a curved handle.", concepts: ["drawings"], harmonics: 30, smoothing: 0.2, create: umbrella }),
  entry({ id: "boat", name: "Sailing boat", category: "Objects", summary: "Hull and a triangular sail.", concepts: ["drawings"], harmonics: 32, smoothing: 0.12, create: boat }),
  entry({ id: "teapot", name: "Teapot", category: "Objects", summary: "A round body with spout and handle.", concepts: ["joined paths"], harmonics: 40, smoothing: 0.15, create: teapot }),
  entry({ id: "hourglass", name: "Hourglass", category: "Objects", summary: "Two chambers meeting at a waist.", concepts: ["sharp edges"], harmonics: 36, smoothing: 0.05, create: hourglass }),
  entry({ id: "india", name: "India", category: "Places", summary: "A simplified mainland outline, not a survey map.", concepts: ["drawings"], harmonics: 48, smoothing: 0.2, create: indiaOutline }),
  entry({ id: "world", name: "Stylized world", category: "Places", summary: "Three simplified landmasses joined so one set of circles can draw them.", concepts: ["joined paths"], harmonics: 50, smoothing: 0.15, create: stylizedWorld }),
  entry({ id: "eiffel", name: "Eiffel Tower", category: "Places", summary: "A tapering lattice reduced to one outline.", concepts: ["drawings"], featured: true, harmonics: 40, smoothing: 0.08, create: eiffel }),
  entry({ id: "taj", name: "Taj Mahal", category: "Places", summary: "Dome, base, and minarets as a single path.", concepts: ["joined paths"], harmonics: 48, smoothing: 0.1, create: taj }),
  entry({ id: "saturn", name: "Saturn", category: "Places", summary: "A planet and a ring, with a travel segment between them.", concepts: ["joined paths"], featured: true, harmonics: 20, smoothing: 0, create: () => joinStrokes([circle(120, 0.42), ellipse(160, 1, 0.22)]) }),
  entry({ id: "profile", name: "Face profile", category: "Places", summary: "An original profile, drawn as one line.", concepts: ["drawings"], harmonics: 36, smoothing: 0.35, create: profile }),
  entry({ id: "portrait", name: "Single-line portrait", category: "Places", summary: "An original one-line face, inspired by continuous-line drawing.", concepts: ["drawings"], harmonics: 48, smoothing: 0.3, create: singleLinePortrait }),
  entry({ id: "fibonacci", name: "Golden spiral", category: "Math", summary: "A spiral that grows by the golden ratio.", concepts: ["spirals"], harmonics: 30, smoothing: 0, create: () => goldenSpiral() }),
  entry({ id: "spiral", name: "Archimedean spiral", category: "Math", summary: "Radius grows steadily with the angle.", concepts: ["spirals"], harmonics: 28, smoothing: 0, create: () => archimedeanSpiral() }),
  entry({ id: "lissajous", name: "Lissajous", category: "Math", summary: "Two sine waves, one for each axis.", concepts: ["sine waves"], featured: true, harmonics: 6, smoothing: 0, create: () => lissajous(3, 2) }),
  entry({ id: "rose", name: "Rose curve", category: "Math", summary: "r = cos(4θ).", concepts: ["rose curves"], harmonics: 12, smoothing: 0, create: () => rose(4) }),
  entry({ id: "cardioid", name: "Cardioid", category: "Math", summary: "A heart-like roulette.", concepts: ["polar curves"], harmonics: 8, smoothing: 0, create: () => cardioid() }),
  entry({ id: "hypotrochoid", name: "Hypotrochoid", category: "Math", summary: "A circle rolling inside a circle.", concepts: ["spirograph"], harmonics: 16, smoothing: 0, create: () => hypotrochoid(5, 3, 2.2) }),
  entry({ id: "epitrochoid", name: "Epitrochoid", category: "Math", summary: "A circle rolling outside a circle.", concepts: ["spirograph"], harmonics: 18, smoothing: 0, create: () => epitrochoid(4, 2, 1.4) }),
  entry({ id: "astroid", name: "Astroid", category: "Math", summary: "A four-cusped superellipse.", concepts: ["parametric curves"], harmonics: 20, smoothing: 0, create: () => astroid() }),
  entry({ id: "trefoil", name: "Trefoil", category: "Math", summary: "A three-lobed knot projection.", concepts: ["parametric curves"], harmonics: 12, smoothing: 0, create: () => trefoil() }),
  entry({ id: "superellipse", name: "Superellipse", category: "Math", summary: "Between a diamond and a square.", concepts: ["parametric curves"], harmonics: 24, smoothing: 0, create: () => superellipse(3.2) }),
  entry({ id: "dragon", name: "Dragon curve", category: "Math", summary: "A folded polyline. The periodic close adds one jump.", concepts: ["fractals"], harmonics: 60, smoothing: 0, create: () => dragon(8) }),
  entry({ id: "hilbert", name: "Hilbert curve", category: "Math", summary: "A space-filling path of order 4.", concepts: ["fractals"], harmonics: 64, smoothing: 0, create: () => hilbert(4) }),
  entry({ id: "koch", name: "Koch snowflake", category: "Math", summary: "A jagged loop. Extra harmonics rebuild the spikes.", concepts: ["fractals", "sharp edges"], harmonics: 48, smoothing: 0, create: () => kochSnowflake(3) }),
  entry({ id: "letter-a", name: "Letter A", category: "Letters", summary: "A single-stroke capital.", concepts: ["stroke letters"], harmonics: 30, smoothing: 0.05, create: () => textToPath("A") }),
  entry({ id: "letter-b", name: "Letter B", category: "Letters", summary: "Loops approximated by one continuous stroke.", concepts: ["stroke letters"], harmonics: 36, smoothing: 0.05, create: () => textToPath("B") }),
  entry({ id: "pi", name: "Pi", category: "Letters", summary: "The π symbol as a stroke path.", concepts: ["symbols"], harmonics: 24, smoothing: 0.05, create: () => textToPath("π") }),
  entry({ id: "sigma", name: "Sigma", category: "Letters", summary: "A summation sign.", concepts: ["symbols"], harmonics: 24, smoothing: 0.05, create: () => textToPath("∑") }),
  entry({ id: "integral", name: "Integral", category: "Letters", summary: "An integral sign.", concepts: ["symbols"], harmonics: 16, smoothing: 0.1, create: () => textToPath("∫") }),
  entry({ id: "omega", name: "Omega", category: "Letters", summary: "A Greek capital omega.", concepts: ["Greek letters"], harmonics: 20, smoothing: 0.08, create: () => textToPath("Ω") }),
  entry({ id: "wave-word", name: "WAVE", category: "Letters", summary: "Four letters joined along a baseline.", concepts: ["stroke letters", "joined paths"], harmonics: 60, smoothing: 0.05, create: () => textToPath("WAVE") }),
  entry({ id: "digits", name: "2026", category: "Letters", summary: "Digits in the same stroke style.", concepts: ["stroke letters"], harmonics: 48, smoothing: 0.05, create: () => textToPath("2026") }),
];

export const CATEGORIES: ExampleCategory[] = ["Geometry", "Nature", "Objects", "Places", "Math", "Letters"];

export function getExample(id: string): Example | undefined {
  return EXAMPLES.find((example) => example.id === id);
}

export function randomExample(): Example {
  return EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)];
}

export function featuredExamples(): Example[] {
  return EXAMPLES.filter((example) => example.featured);
}
