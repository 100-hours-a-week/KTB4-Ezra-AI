import { Scale, Stamp } from "lucide-react";

export function ChatHeader() {
  return (
    <header className="border-b border-primary/15 bg-card/95 px-4 py-3 shadow-sm">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 sm:px-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-md shadow-sm">
            <Scale className="size-5" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-base font-semibold">놀부법전</span>
            <span className="text-muted-foreground truncate text-xs">
              사소한 억울함도 엄숙하게 접수합니다
            </span>
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-1.5 rounded-md border border-primary/20 bg-accent/50 px-2.5 py-1 text-xs font-medium text-accent-foreground sm:flex">
          <Stamp className="size-3.5" />
          사건 접수중
        </div>
      </div>
    </header>
  );
}
