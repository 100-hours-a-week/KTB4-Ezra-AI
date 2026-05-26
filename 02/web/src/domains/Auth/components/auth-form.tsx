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
    title: "로그인",
    description: "이메일과 비밀번호를 입력하세요.",
    submitLabel: "로그인",
    alternateText: "계정이 없으신가요?",
    alternateHref: "/signup",
    alternateLabel: "회원가입",
  },
  signup: {
    title: "회원가입",
    description: "닉네임, 이메일, 비밀번호를 입력하세요.",
    submitLabel: "회원가입",
    alternateText: "이미 계정이 있으신가요?",
    alternateHref: "/login",
    alternateLabel: "로그인",
  },
} as const;

function resolveErrorMessage(error: unknown, mode: AuthMode): string {
  if (error instanceof ApiError) {
    if (mode === "login" && error.status === 401) {
      return "이메일 또는 비밀번호가 올바르지 않습니다.";
    }
    if (mode === "signup" && error.status === 409) {
      return "이미 사용 중인 이메일입니다.";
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
  return "문제가 발생했습니다. 다시 시도해 주세요.";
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
    mode: "onTouched",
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
              label="닉네임"
            >
              <Input
                aria-describedby={errors.nickname ? "nickname-error" : undefined}
                aria-invalid={Boolean(errors.nickname)}
                autoComplete="username"
                id="nickname"
                type="text"
                {...register("nickname", {
                  required: isSignup ? "닉네임을 입력하세요." : false,
                  minLength: {
                    value: nicknameMinLength,
                    message: `${nicknameMinLength}자 이상 입력하세요.`,
                  },
                  maxLength: {
                    value: nicknameMaxLength,
                    message: `${nicknameMaxLength}자 이하로 입력하세요.`,
                  },
                })}
              />
            </FieldGroup>
          ) : null}

          <FieldGroup error={errors.email?.message} id="email" label="이메일">
            <Input
              aria-describedby={errors.email ? "email-error" : undefined}
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              id="email"
              type="email"
              {...register("email", {
                required: "이메일을 입력하세요.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "올바른 이메일 주소를 입력하세요.",
                },
              })}
            />
          </FieldGroup>

          <FieldGroup
            error={errors.password?.message}
            id="password"
            label="비밀번호"
          >
            <Input
              aria-describedby={errors.password ? "password-error" : undefined}
              aria-invalid={Boolean(errors.password)}
              autoComplete={isSignup ? "new-password" : "current-password"}
              id="password"
              type="password"
              {...register("password", {
                required: "비밀번호를 입력하세요.",
                minLength: {
                  value: passwordMinLength,
                  message: `${passwordMinLength}자 이상 입력하세요.`,
                },
              })}
            />
          </FieldGroup>

          {isSignup ? (
            <FieldGroup
              error={errors.confirmPassword?.message}
              id="confirm-password"
              label="비밀번호 확인"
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
                  required: "비밀번호를 다시 입력하세요.",
                  validate: (value) =>
                    value === getValues("password") ||
                    "비밀번호가 일치하지 않습니다.",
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
