import type { Metadata } from "next";
import { FrequencyLab } from "@/components/frequency-lab";

export const metadata: Metadata = { title: "Frequency Explorer" };

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Frequency explorer</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">The same signal, seen as a wave and as a set of frequencies. Click a bar to take that frequency out.</p>
      </header>
      <FrequencyLab />
    </div>
  );
}
