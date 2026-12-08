import type { Metadata } from "next";
import { ExperimentView } from "@/components/activity-views";
import { EXPERIMENTS } from "@/data/activities";

export function generateStaticParams() {
  return EXPERIMENTS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: EXPERIMENTS.find((item) => item.slug === slug)?.title ?? "Experiment" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ExperimentView slug={slug} />;
}
