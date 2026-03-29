import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
      <div className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--card)] p-10 text-center shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
          SSMS Next
        </p>
        <h1 className="mt-3 text-3xl font-bold">Enterprise HR migration base</h1>
        <p className="mt-4 text-sm text-[var(--muted-foreground)]">
          Phase 0 infrastructure is ready. Continue through the authenticated
          login flow to reach the employee foundation page.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-[var(--accent)] px-5 font-medium text-white"
        >
          Open login
        </Link>
      </div>
    </main>
  );
}
