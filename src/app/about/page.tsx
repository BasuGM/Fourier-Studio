import type { Metadata } from "next";
import { MathBlock } from "@/components/math-block";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <article className="grid max-w-2xl gap-4 text-base leading-7">
      <h1 className="text-3xl font-semibold tracking-tight">About Fourier Studio</h1>
      <p>
        Fourier Studio is a client-side playground. Drawings, audio, and uploaded images are processed in your browser. There is no account and no server-side store.
      </p>
      <p>
        A drawing is treated as a complex signal, z(t) = x(t) + iy(t). The discrete Fourier transform used here is normalized so each coefficient is already the radius and starting angle of a circle:
      </p>
      <MathBlock tex="c_k=\frac{1}{N}\sum_{n=0}^{N-1} z_n e^{-2\pi i kn/N}" />
      <p>
        Reconstruction sums those circles with no extra factor. A positive frequency rotates one way, a negative frequency the other. This is the DFT of a finite sample, not the continuous Fourier transform, and not an infinite Fourier series. The lessons name which one is on screen.
      </p>
      <p>
        Paths are resampled by arc length before the transform, so a slow part of a sketch does not dominate the coefficients. Shapes made of several pieces are joined with short travel segments. Those joins are part of the signal the circles draw.
      </p>
      <p>
        Silhouettes, the portrait, and the simplified India and world outlines are original drawings made for this project. They are teaching shapes, not maps or archival tracings. The mathematical curves are standard parametric formulas.
      </p>
      <p>
        The fast transform is the radix-2 Cooley–Tukey algorithm, checked against a direct DFT. Square-wave partial sums follow the classical odd-harmonic series.
      </p>
    </article>
  );
}
