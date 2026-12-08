import type { Metadata } from "next";
import { StudioApp } from "@/components/studio-app";

export const metadata: Metadata = {
  title: "Epicycle Studio",
  description: "Draw a shape and watch rotating circles reconstruct it.",
};

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Epicycle Studio</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
          A closed drawing is a loop in the plane. Its Fourier coefficients are the circles that draw it.
        </p>
      </header>
      <StudioApp />
    </div>
  );
}
