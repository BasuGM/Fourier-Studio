export const PALETTES: Record<string, string[]> = {
  Studio: ["#3B82F6", "#8B5CF6", "#F97360", "#10B981", "#FBBF24", "#06B6D4"],
  Ocean: ["#06B6D4", "#3B82F6", "#6366F1", "#8B5CF6", "#243247", "#10B981"],
  Sunset: ["#F97360", "#FBBF24", "#F59E0B", "#8B5CF6", "#3B82F6", "#EC4899"],
  Meadow: ["#10B981", "#34D399", "#FBBF24", "#06B6D4", "#3B82F6", "#243247"],
};

export const PALETTE_NAMES = Object.keys(PALETTES);

export function paletteColor(name: string, index: number): string {
  const colors = PALETTES[name] ?? PALETTES.Studio;
  return colors[index % colors.length];
}
