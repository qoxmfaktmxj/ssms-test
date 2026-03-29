import { redirect } from "next/navigation";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { auth } from "@/lib/auth";

export default async function AuthenticatedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Topbar user={session.user} />
      <div className="mx-auto flex max-w-[1600px]">
        <Sidebar />
        <main className="min-h-[calc(100vh-56px)] flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
