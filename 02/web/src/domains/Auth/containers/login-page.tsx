import { AuthForm } from "@/domains/Auth/components/auth-form";

export function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12 text-stone-950 sm:px-10 lg:px-12 lg:py-16">
      <AuthForm mode="login" />
    </main>
  );
}
