import type { Metadata } from "next";
import { ImageLab } from "@/components/image-lab";

export const metadata: Metadata = { title: "Image Frequency Lab" };

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Image frequency lab</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">Pictures have frequencies too. Smooth areas are slow changes. Edges are fast ones. Uploads never leave this browser.</p>
      </header>
      <ImageLab />
    </div>
  );
}
