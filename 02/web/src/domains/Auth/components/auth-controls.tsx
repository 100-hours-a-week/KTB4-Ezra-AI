"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { LogOut, SquareArrowOutUpRight, User } from "lucide-react";
import Link from "next/link";

export function AuthControls({
  currentUser,
  isLoggingOut,
  onLogout,
}: {
  currentUser: ReturnType<typeof useCurrentUser>;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  if (currentUser.status === "loading") {
    return <div aria-hidden="true" className="h-9 w-9" />;
  }

  if (currentUser.status === "authenticated") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full">
            <User size={18} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="bg-white shadow" align="end">
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <SquareArrowOutUpRight size={14} />
              View profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            disabled={isLoggingOut}
            onClick={onLogout}
          >
            <LogOut size={14} />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button asChild variant="outline">
      <Link href="/login">Log in</Link>
    </Button>
  );
}
