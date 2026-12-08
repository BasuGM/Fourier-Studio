import type { Metadata } from "next";
import { StudioApp } from "@/components/studio-app";

export const metadata: Metadata = {
  title: "Epicycle Studio",
  description: "Draw a shape and watch rotating circles reconstruct it.",
};

export default function Page() {
  return (
    <div className="studio-fit grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-2 sm:gap-3">
      <header className="max-w-3xl">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Epicycle Studio</h1>
        <p className="mt-0.5 text-sm leading-5 text-muted">
          A closed drawing is a loop in the plane. Its Fourier coefficients are the circles that draw it.
        </p>
      </header>
      <StudioApp />
    </div>
  );
}
