import { auth } from "@/lib/auth";
import { getEmployeesPage } from "@/lib/employees";
import { createScopedPrisma } from "@/lib/scoped-prisma";

import { EmployeesWorkspace } from "./employees-workspace";

export default async function EmployeesPage() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const scopedPrisma = createScopedPrisma(session.user.enterCd, {
    userId: session.user.id,
  });

  const data = await getEmployeesPage(scopedPrisma, session.user.enterCd, {
    page: 1,
    pageSize: 50,
    search: "",
  });

  return <EmployeesWorkspace initialData={data} />;
}
