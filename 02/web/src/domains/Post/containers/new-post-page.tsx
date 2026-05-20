import { Button } from "@/components/ui/button";
import { NewPostForm } from "@/domains/Post/components/new-post-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function NewPostPage() {
  return (
    <main className="min-h-screen px-5 py-8 text-stone-950 sm:px-8">
      <section className="mx-auto w-full max-w-2xl">
        <Button asChild className="mb-8" variant="outline">
          <Link href="/">
            <ArrowLeft aria-hidden="true" size={16} />
            Back
          </Link>
        </Button>

        <header className="mb-8">
          <h1 className="text-4xl font-semibold leading-tight">
            Create new post
          </h1>
          <p className="mt-3 text-base leading-7 text-stone-600">
            Write a title, summary, tags, and content.
          </p>
        </header>

        <NewPostForm />
      </section>
    </main>
  );
}
