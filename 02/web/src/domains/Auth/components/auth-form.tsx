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
import { loginRequest, signupRequest } from "@/domains/Auth/api";
import type { AuthFormValues, AuthMode } from "@/domains/Auth/types";
import { ApiError } from "@/lib/api-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";

const passwordMinLength = 8;
const nicknameMinLength = 2;
const nicknameMaxLength = 8;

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
    description: "Start with your nickname, email, and password.",
    submitLabel: "Create account",
    alternateText: "Already have an account?",
    alternateHref: "/login",
    alternateLabel: "Log in",
  },
} as const;

function resolveErrorMessage(error: unknown, mode: AuthMode): string {
  if (error instanceof ApiError) {
    if (mode === "login" && error.status === 401) {
      return "Email or password is incorrect.";
    }
    if (mode === "signup" && error.status === 409) {
      return "An account with that email already exists.";
    }
    if (
      error.detail &&
      typeof error.detail === "object" &&
      "detail" in error.detail &&
      typeof (error.detail as { detail: unknown }).detail === "string"
    ) {
      return (error.detail as { detail: string }).detail;
    }
  }
  return "Something went wrong. Please try again.";
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isSignup = mode === "signup";
  const content = authContent[mode];

  const {
    formState: { errors, isSubmitting },
    getValues,
    handleSubmit,
    register,
  } = useForm<AuthFormValues>({
    defaultValues: {
      nickname: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const submitAuthForm = async (values: AuthFormValues) => {
    setSubmitError(null);
    try {
      if (isSignup) {
        await signupRequest({
          email: values.email,
          nickname: values.nickname,
          password: values.password,
        });
      }
      await loginRequest({ email: values.email, password: values.password });
      router.push("/");
      router.refresh();
    } catch (error) {
      setSubmitError(resolveErrorMessage(error, mode));
    }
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
            <FieldGroup
              error={errors.nickname?.message}
              id="nickname"
              label="Nickname"
            >
              <Input
                aria-describedby={errors.nickname ? "nickname-error" : undefined}
                aria-invalid={Boolean(errors.nickname)}
                id="nickname"
                type="text"
                {...register("nickname", {
                  required: isSignup ? "Enter your nickname." : false,
                  minLength: {
                    value: nicknameMinLength,
                    message: `Use at least ${nicknameMinLength} characters.`,
                  },
                  maxLength: {
                    value: nicknameMaxLength,
                    message: `Use at most ${nicknameMaxLength} characters.`,
                  },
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

          {submitError ? (
            <p
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              role="alert"
            >
              {submitError}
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
