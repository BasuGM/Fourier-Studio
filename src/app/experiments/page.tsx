import type { Metadata } from "next";
import { ExperimentIndex } from "@/components/activity-views";

export const metadata: Metadata = { title: "Experiments" };

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Experiments</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">Small interactive demonstrations. Each one makes a single idea visible.</p>
      </header>
      <ExperimentIndex />
    </div>
  );
}
