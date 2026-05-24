"use client";

import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { NewPostForm } from "@/domains/Post/components/new-post-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function NewPostPage() {
  const router = useRouter();
  const currentUser = useCurrentUser();

  useEffect(() => {
    if (currentUser.status === "anonymous") {
      router.replace("/login");
    }
  }, [currentUser.status, router]);

  if (currentUser.status !== "authenticated") {
    return null;
  }

  return (
    <main className="min-h-screen px-5 py-8 text-stone-950 sm:px-8">
      <section className="mx-auto w-full max-w-2xl">
        <Button asChild className="mb-8" variant="outline">
          <Link href="/">
            <ArrowLeft aria-hidden="true" size={16} />
            뒤로
          </Link>
        </Button>

        <header className="mb-8">
          <h1 className="text-4xl font-semibold leading-tight">
            새 글 작성
          </h1>
          <p className="mt-3 text-base leading-7 text-stone-600">
            제목, 요약, 내용을 작성하세요.
          </p>
        </header>

        <NewPostForm />
      </section>
    </main>
  );
}
