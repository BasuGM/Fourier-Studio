import type { Metadata } from "next";
import { StudioApp } from "@/components/studio-app";

export const metadata: Metadata = {
  title: "Epicycle Studio",
  description: "Draw a shape and watch rotating circles reconstruct it.",
};

export default function Page() {
  return (
    <div className="grid min-w-0 gap-3 lg:h-[calc(100dvh-7.5rem)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-4">
      <header className="max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Epicycle Studio</h1>
        <p className="mt-1 text-sm leading-5 text-muted">
          A closed drawing is a loop in the plane. Its Fourier coefficients are the circles that draw it.
        </p>
      </header>
      <StudioApp />
    </div>
  );
}
