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
import {
  deleteMeRequest,
  updateMeRequest,
  type UpdateMeRequest,
} from "@/domains/Auth/api";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { ApiError } from "@/lib/api-client";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";
import { mutate } from "swr";

const nicknameMinLength = 2;
const nicknameMaxLength = 8;

type ProfileFormValues = {
  nickname: string;
  email: string;
};

export function ProfilePage() {
  const currentUser = useCurrentUser();
  const router = useRouter();

  if (currentUser.status === "loading") {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center justify-center px-5">
        <p className="text-sm text-stone-500">불러오는 중...</p>
      </main>
    );
  }

  if (currentUser.status === "anonymous") {
    router.replace("/login");
    return null;
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col gap-6 px-5 py-10">
      <ProfileForm user={currentUser.user} />
      <DeleteAccount />
    </main>
  );
}

function ProfileForm({ user }: { user: { nickname: string; email: string } }) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    formState: { errors, isSubmitting, isDirty },
    handleSubmit,
    register,
    reset,
  } = useForm<ProfileFormValues>({
    defaultValues: {
      nickname: user.nickname,
      email: user.email,
    },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    setSubmitError(null);
    setSubmitSuccess(false);

    const body: UpdateMeRequest = {};
    if (values.nickname !== user.nickname) body.nickname = values.nickname;
    if (values.email !== user.email) body.email = values.email;

    if (Object.keys(body).length === 0) return;

    try {
      const updated = await updateMeRequest(body);
      await mutate(["/users/me"]);
      reset({ nickname: updated.nickname, email: updated.email });
      setSubmitSuccess(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setSubmitError("이미 사용 중인 이메일입니다.");
      } else {
        setSubmitError("문제가 발생했습니다. 다시 시도해 주세요.");
      }
    }
  };

  return (
    <Card className="py-8 px-4">
      <CardHeader>
        <CardTitle>프로필 수정</CardTitle>
        <CardDescription>닉네임이나 이메일을 변경할 수 있습니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup
            error={errors.nickname?.message}
            id="nickname"
            label="닉네임"
          >
            <Input
              aria-describedby={errors.nickname ? "nickname-error" : undefined}
              aria-invalid={Boolean(errors.nickname)}
              id="nickname"
              type="text"
              {...register("nickname", {
                required: "닉네임을 입력하세요.",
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

          {submitError ? (
            <p
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              role="alert"
            >
              {submitError}
            </p>
          ) : null}

          {submitSuccess ? (
            <p
              className="rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700"
              role="status"
            >
              프로필이 수정되었습니다.
            </p>
          ) : null}

          <Button className="w-full" disabled={isSubmitting || !isDirty} type="submit">
            {isSubmitting ? "저장 중..." : "변경사항 저장"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function DeleteAccount() {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteMeRequest();
      router.push("/");
      router.refresh();
    } catch {
      setError("계정을 삭제할 수 없습니다. 다시 시도해 주세요.");
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-red-200 py-8 px-4">
      <CardHeader>
        <CardTitle>계정 삭제</CardTitle>
        <CardDescription>
          계정과 모든 관련 데이터를 영구적으로 삭제합니다. 이 작업은 되돌릴 수
          없습니다.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {isConfirming ? (
          <div className="space-y-3">
            <p className="text-sm text-stone-700">
              정말 삭제하시겠습니까? 계정이 영구적으로 삭제됩니다.
            </p>
            <div className="flex gap-2">
              <Button
                disabled={isDeleting}
                onClick={handleDelete}
                variant="destructive"
              >
                {isDeleting ? "삭제 중..." : "네, 계정을 삭제합니다"}
              </Button>
              <Button
                disabled={isDeleting}
                onClick={() => setIsConfirming(false)}
                variant="outline"
              >
                취소
              </Button>
            </div>
          </div>
        ) : (
          <Button onClick={() => setIsConfirming(true)} variant="destructive">
            계정 삭제
          </Button>
        )}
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
