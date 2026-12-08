import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearnChapter } from "@/components/learn-view";
import { getLesson, LESSONS } from "@/data/lessons";

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: getLesson(slug)?.title ?? "Learn" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();
  return <LearnChapter lesson={lesson} />;
}
