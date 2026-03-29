import Link from "next/link";

const groups = [
  {
    title: "인사관리",
    items: [
      { href: "/employees", label: "직원 목록", active: true },
      { href: "#", label: "근태 관리", active: false },
      { href: "#", label: "담당자 현황", active: false },
      { href: "#", label: "휴가 / 외출 관리", active: false },
    ],
  },
  {
    title: "고객관리",
    items: [
      { href: "#", label: "고객사 관리", active: false },
      { href: "#", label: "고객사 방문", active: false },
    ],
  },
  {
    title: "시스템",
    items: [
      { href: "#", label: "사용자 관리", active: false },
      { href: "#", label: "조직 관리", active: false },
      { href: "#", label: "시스템 로그", active: false },
    ],
  },
] as const;

export function Sidebar() {
  return (
    <aside
      aria-label="Sidebar menu"
      className="hidden w-60 shrink-0 border-r border-[var(--border)] bg-[var(--card)] px-4 py-6 lg:block"
    >
      <div className="mb-6 space-y-1">
        <p className="text-sm font-semibold tracking-[0.2em] text-[var(--muted-foreground)]">
          SSMS Next
        </p>
        <p className="text-xs text-[var(--muted-foreground)]">
          운영 콘솔 베이스
        </p>
      </div>

      <nav className="space-y-6">
        {groups.map((group) => (
          <div key={group.title} className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex h-10 items-center rounded-md px-3 text-sm transition ${
                    item.active
                      ? "border-l-[3px] border-[var(--accent)] bg-blue-50 font-medium text-[var(--accent)]"
                      : "text-[var(--foreground)] hover:bg-[var(--muted)]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
