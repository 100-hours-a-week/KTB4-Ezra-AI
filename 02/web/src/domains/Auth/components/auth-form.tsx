"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthFormValues, AuthMode } from "@/domains/Auth/types";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";

const passwordMinLength = 8;

const authContent = {
  login: {
    title: "Log in",
    description: "Use your account email and password.",
    submitLabel: "Log in",
    alternateText: "Need an account?",
    alternateHref: "/signup",
    alternateLabel: "Sign up",
  },
  signup: {
    title: "Create account",
    description: "Start with your name, email, and password.",
    submitLabel: "Create account",
    alternateText: "Already have an account?",
    alternateHref: "/login",
    alternateLabel: "Log in",
  },
} as const;

export function AuthForm({ mode }: { mode: AuthMode }) {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const isSignup = mode === "signup";
  const content = authContent[mode];

  const {
    formState: { errors, isSubmitting },
    getValues,
    handleSubmit,
    register,
  } = useForm<AuthFormValues>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const submitAuthForm = (values: AuthFormValues) => {
    setSubmittedEmail(values.email);
  };

  return (
    <Card className="w-full max-w-md py-8 px-4">
      <CardHeader>
        <CardTitle>{content.title}</CardTitle>
        <CardDescription>{content.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit(submitAuthForm)}>
          {isSignup ? (
            <FieldGroup error={errors.name?.message} id="name" label="Name">
              <Input
                aria-describedby={errors.name ? "name-error" : undefined}
                aria-invalid={Boolean(errors.name)}
                id="name"
                type="text"
                {...register("name", {
                  required: isSignup ? "Enter your name." : false,
                })}
              />
            </FieldGroup>
          ) : null}

          <FieldGroup error={errors.email?.message} id="email" label="Email">
            <Input
              aria-describedby={errors.email ? "email-error" : undefined}
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              id="email"
              type="email"
              {...register("email", {
                required: "Enter your email.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              })}
            />
          </FieldGroup>

          <FieldGroup
            error={errors.password?.message}
            id="password"
            label="Password"
          >
            <Input
              aria-describedby={errors.password ? "password-error" : undefined}
              aria-invalid={Boolean(errors.password)}
              autoComplete={isSignup ? "new-password" : "current-password"}
              id="password"
              type="password"
              {...register("password", {
                required: "Enter your password.",
                minLength: {
                  value: passwordMinLength,
                  message: `Use at least ${passwordMinLength} characters.`,
                },
              })}
            />
          </FieldGroup>

          {isSignup ? (
            <FieldGroup
              error={errors.confirmPassword?.message}
              id="confirm-password"
              label="Confirm password"
            >
              <Input
                aria-describedby={
                  errors.confirmPassword ? "confirm-password-error" : undefined
                }
                aria-invalid={Boolean(errors.confirmPassword)}
                autoComplete="new-password"
                id="confirm-password"
                type="password"
                {...register("confirmPassword", {
                  required: "Confirm your password.",
                  validate: (value) =>
                    value === getValues("password") ||
                    "Passwords do not match.",
                })}
              />
            </FieldGroup>
          ) : null}

          {submittedEmail ? (
            <p className="rounded-xl border border-stone-200 bg-stone-100 px-3 py-2 text-sm text-stone-600">
              Submitted for {submittedEmail}.
            </p>
          ) : null}

          <Button className="w-full" disabled={isSubmitting} type="submit">
            {content.submitLabel}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-stone-500">
          <span>{content.alternateText}</span>
          <Button asChild className="h-auto px-0 py-0" variant="ghost">
            <Link href={content.alternateHref}>{content.alternateLabel}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function FieldGroup({
  children,
  error,
  id,
  label,
}: {
  children: ReactNode;
  error?: string;
  id: string;
  label: string;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-sm text-stone-600" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
