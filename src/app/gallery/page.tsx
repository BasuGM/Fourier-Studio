import type { Metadata } from "next";
import { GalleryView } from "@/components/gallery-view";

export const metadata: Metadata = { title: "Example Gallery" };

export default function Page() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Example gallery</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">Start from a shape. Favorites stay on this device.</p>
      </header>
      <GalleryView />
    </div>
  );
}
