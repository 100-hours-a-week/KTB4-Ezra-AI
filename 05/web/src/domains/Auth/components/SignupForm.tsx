"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { ApiError } from "@/utils/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "../hooks/useAuth";
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../types";

type SignupValues = {
  email: string;
  nickname: string;
  password: string;
};

export function SignupForm() {
  const { signup } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    defaultValues: { email: "", nickname: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signup(values);
      // Signup auto-logs in; redirect is handled by useRedirectIfAuthenticated.
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Sign up failed. Please try again.",
      );
    }
  });

  return (
    <Card className="w-full max-w-sm rounded-md border-primary/20 bg-card/95 shadow-lg">
      <CardHeader>
        <CardTitle>사건부 만들기</CardTitle>
        <CardDescription>
          사소한 분쟁도 근엄하게 다룰 별칭을 정해주세요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="signup-form"
          onSubmit={onSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">이메일</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email", { required: "이메일을 입력해주세요" })}
            />
            {errors.email && (
              <p className="text-destructive text-sm">{errors.email.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="nickname">닉네임</Label>
            <Input
              id="nickname"
              autoComplete="nickname"
              aria-invalid={Boolean(errors.nickname)}
              {...register("nickname", {
                required: "닉네임을 입력해주세요",
                minLength: {
                  value: NICKNAME_MIN_LENGTH,
                  message: `${NICKNAME_MIN_LENGTH}글자 이상 입력해주세요`,
                },
                maxLength: {
                  value: NICKNAME_MAX_LENGTH,
                  message: `${NICKNAME_MAX_LENGTH}글자 이상 입력해주세요`,
                },
              })}
            />
            {errors.nickname && (
              <p className="text-destructive text-sm">
                {errors.nickname.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">비밀번호</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password", {
                required: "비밀번호를 입력해주세요",
                minLength: {
                  value: PASSWORD_MIN_LENGTH,
                  message: `${PASSWORD_MIN_LENGTH}자 이상 입력해주세요`,
                },
                maxLength: {
                  value: PASSWORD_MAX_LENGTH,
                  message: `${PASSWORD_MAX_LENGTH}자 이상 입력해주세요`,
                },
              })}
            />
            {errors.password && (
              <p className="text-destructive text-sm">
                {errors.password.message}
              </p>
            )}
          </div>
          {formError && (
            <p className="text-destructive text-sm" role="alert">
              {formError}
            </p>
          )}
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        <Button
          type="submit"
          form="signup-form"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          등록하기
        </Button>
        <p className="text-muted-foreground text-sm">
          이미 사건부가 있나요?{" "}
          <Link
            href="/login"
            className="text-foreground underline underline-offset-4"
          >
            입정하기
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
