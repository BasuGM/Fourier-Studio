import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";

export const metadata: Metadata = {
  title: "Fourier Studio",
  description: "An interactive playground for Fourier series, epicycles, waves, and images.",
};

export default function Page() {
  return <HomePage />;
}
