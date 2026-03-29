"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      redirect: false,
      enterCd: formData.get("enterCd"),
      sabun: formData.get("sabun"),
      password: formData.get("password"),
    });

    setLoading(false);

    if (result?.error) {
      setError("Login failed. Check enterCd, sabun, and password.");
      return;
    }

    router.push("/employees");
    router.refresh();
  }

    return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
      <form
        className="w-full max-w-md rounded-lg border border-[var(--border)] bg-[var(--card)] p-8 shadow-sm"
        onSubmit={onSubmit}
      >
        <div className="mb-8 space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
            SSMS Next
          </p>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            로그인
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            회사 코드, 사번, 비밀번호로 인증합니다. 로컬 개발용 시드 계정은
            환경 변수로 설정된 비밀번호를 사용합니다.
          </p>
        </div>

        <div className="space-y-4">
          <label className="block space-y-2 text-sm">
            <span>회사 코드</span>
            <input
              required
              name="enterCd"
              placeholder="ENT01"
              className="h-11 w-full rounded-md border border-[var(--border)] bg-white px-3 outline-none ring-0 transition focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-2 text-sm">
            <span>사번</span>
            <input
              required
              name="sabun"
              placeholder="admin"
              className="h-11 w-full rounded-md border border-[var(--border)] bg-white px-3 outline-none ring-0 transition focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-2 text-sm">
            <span>비밀번호</span>
            <input
              required
              type="password"
              name="password"
              placeholder="비밀번호를 입력하세요"
              className="h-11 w-full rounded-md border border-[var(--border)] bg-white px-3 outline-none ring-0 transition focus:border-[var(--accent)]"
            />
          </label>
        </div>

        {error ? (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex h-11 w-full items-center justify-center rounded-md bg-[var(--accent)] font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>
    </main>
  );
}
