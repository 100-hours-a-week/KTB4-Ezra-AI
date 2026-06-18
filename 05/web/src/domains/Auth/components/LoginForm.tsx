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
import { PASSWORD_MIN_LENGTH } from "../types";

type LoginValues = {
  email: string;
  password: string;
};

export function LoginForm() {
  const { login } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login(values);
      // Navigation away is handled by useRedirectIfAuthenticated on the page.
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Login failed. Please try again.",
      );
    }
  });

  return (
    <Card className="w-full max-w-sm rounded-md border-primary/20 bg-card/95 shadow-lg">
      <CardHeader>
        <CardTitle>법정 입장</CardTitle>
        <CardDescription>
          오늘의 억울함을 놀부법전 사건부에 올려보세요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="login-form"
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
            <Label htmlFor="password">비밀번호</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password", {
                required: "비밀번호를 입력해주세요",
                minLength: {
                  value: PASSWORD_MIN_LENGTH,
                  message: `${PASSWORD_MIN_LENGTH}글자 이상 입력해주세요`,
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
          form="login-form"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          입정하기
        </Button>
        <p className="text-muted-foreground text-sm">
          처음 오셨나요?{" "}
          <Link
            href="/signup"
            className="text-foreground underline underline-offset-4"
          >
            사건부 만들기
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
