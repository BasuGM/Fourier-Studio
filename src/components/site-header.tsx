"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

const links = [
  ["/studio/", "Studio"],
  ["/waves/", "Waves"],
  ["/frequency/", "Frequency"],
  ["/images/", "Images"],
  ["/experiments/", "Experiments"],
  ["/challenges/", "Challenges"],
  ["/gallery/", "Gallery"],
  ["/learn/", "Learn"],
  ["/about/", "About"],
];

function clean(path: string) {
  return path.length > 1 ? path.replace(/\/$/, "") : path;
}

function isCurrent(pathname: string, href: string) {
  const target = clean(href);
  return pathname === target || pathname.startsWith(`${target}/`);
}

export function SiteHeader() {
  const pathname = clean(usePathname() || "/");
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0 text-base font-semibold tracking-tight text-ink">
          Fourier Studio
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm text-muted hover:bg-[#eef2ff] hover:text-ink",
                isCurrent(pathname, href) && "bg-[#eef2ff] font-medium text-blue",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full border border-line lg:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open ? (
        <nav className="grid gap-1 border-t border-line px-4 py-3 lg:hidden" aria-label="Mobile">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-xl px-3 py-2 text-sm hover:bg-[#eef2ff]",
                isCurrent(pathname, href) && "bg-[#eef2ff] font-medium text-blue",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
