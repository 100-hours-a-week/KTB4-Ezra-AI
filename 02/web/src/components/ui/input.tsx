import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "flex h-10 w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-base text-stone-950 outline-none transition placeholder:text-stone-500 disabled:cursor-not-allowed disabled:opacity-50 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/15 aria-invalid:border-red-500 aria-invalid:focus:border-red-500 aria-invalid:focus:ring-red-500/20 md:text-sm",
        className,
      )}
      data-slot="input"
      type={type}
      {...props}
    />
  );
}

export { Input };
