"use client";

import { Button } from "@/components/ui/button";
import { PencilLine } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const authRoutes = new Set(["/login", "/signup"]);

export function TopNavigation() {
  const pathname = usePathname();

  if (authRoutes.has(pathname)) {
    return null;
  }

  return (
    <header className="border-b border-stone-200 bg-stone-100">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-5 sm:px-8">
        <Link className="text-base font-semibold text-stone-950" href="/">
          Edu Community
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-2">
          <Button asChild>
            <Link href="/posts/new">
              <PencilLine aria-hidden="true" size={16} />
              New post
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">Login</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
