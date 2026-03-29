"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

type TopbarProps = {
  user: {
    name?: string | null;
    orgNm?: string | null;
    roleCd: string;
  };
};

export function Topbar({ user }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-6">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold">SSMS Next</p>
          <p className="text-xs text-[var(--muted-foreground)]">
            직원 목록 마이그레이션
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium">{user.name ?? "Unknown user"}</p>
            <p className="text-xs text-[var(--muted-foreground)]">
              {user.orgNm ?? "No org"} / {user.roleCd}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border)] px-3 text-sm text-[var(--foreground)] transition hover:bg-[var(--muted)]"
          >
            <LogOut className="h-4 w-4" />
            로그아웃
          </button>
        </div>
      </div>
    </header>
  );
}
