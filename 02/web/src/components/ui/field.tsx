import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import * as React from "react";
import type { FieldError as HookFormFieldError } from "react-hook-form";

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-5", className)}
      data-slot="field-group"
      {...props}
    />
  );
}

function Field({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("group/field flex flex-col gap-2", className)}
      data-slot="field"
      {...props}
    />
  );
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      className={cn("group-data-[invalid=true]/field:text-red-600", className)}
      data-slot="field-label"
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("text-sm text-stone-500", className)}
      data-slot="field-description"
      {...props}
    />
  );
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"p"> & {
  errors?: Array<HookFormFieldError | undefined>;
}) {
  const message = errors?.find((error) => error?.message)?.message;

  if (!children && !message) {
    return null;
  }

  return (
    <p
      className={cn("text-sm text-red-600", className)}
      data-slot="field-error"
      {...props}
    >
      {children ?? message}
    </p>
  );
}

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel };
