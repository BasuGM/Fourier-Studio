import type { Metadata } from "next";
import { LearnIndex } from "@/components/learn-view";

export const metadata: Metadata = { title: "Learn" };

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Learn</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">Short chapters. The picture moves before the formula shows up.</p>
      </header>
      <LearnIndex />
    </div>
  );
}
