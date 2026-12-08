"use client";

import katex from "katex";
import "katex/dist/katex.min.css";

export function MathBlock({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: true });
  return <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />;
}
