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
        <p className="text-sm text-stone-500">Loading...</p>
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
        setSubmitError("That email is already in use.");
      } else {
        setSubmitError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <Card className="py-8 px-4">
      <CardHeader>
        <CardTitle>Edit profile</CardTitle>
        <CardDescription>Update your nickname or email.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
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
                required: "Enter your nickname.",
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
              Profile updated.
            </p>
          ) : null}

          <Button className="w-full" disabled={isSubmitting || !isDirty} type="submit">
            {isSubmitting ? "Saving..." : "Save changes"}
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
      setError("Failed to delete account. Please try again.");
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-red-200 py-8 px-4">
      <CardHeader>
        <CardTitle>Delete account</CardTitle>
        <CardDescription>
          Permanently delete your account and all associated data. This action
          cannot be undone.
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
              Are you sure? This will permanently delete your account.
            </p>
            <div className="flex gap-2">
              <Button
                disabled={isDeleting}
                onClick={handleDelete}
                variant="destructive"
              >
                {isDeleting ? "Deleting..." : "Yes, delete my account"}
              </Button>
              <Button
                disabled={isDeleting}
                onClick={() => setIsConfirming(false)}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button onClick={() => setIsConfirming(true)} variant="destructive">
            Delete account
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
