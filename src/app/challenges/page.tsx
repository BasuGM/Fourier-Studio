import type { Metadata } from "next";
import { ChallengeIndex } from "@/components/activity-views";

export const metadata: Metadata = { title: "Challenges" };

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Challenges</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">Short puzzles with a hint when you want one. Nothing here is a scoreboard.</p>
      </header>
      <ChallengeIndex />
    </div>
  );
}
