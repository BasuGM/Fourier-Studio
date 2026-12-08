import type { Metadata } from "next";
import { WaveLab } from "@/components/wave-lab";

export const metadata: Metadata = { title: "Wave Playground" };

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Wave playground</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">Add sine waves, compare them with a classic shape, and listen only when you ask to.</p>
      </header>
      <WaveLab />
    </div>
  );
}
