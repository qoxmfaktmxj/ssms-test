import { NextRequest } from "next/server";

import { createAction } from "@/lib/create-action";
import { getEmployeesPage } from "@/lib/employees";
import { getEmployeesSchema } from "@/types/employee";

export const GET = createAction({
  schema: getEmployeesSchema,
  getInput: async (request: NextRequest) =>
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  handler: async (input, { session, prisma }) => {
    return getEmployeesPage(prisma, session.user.enterCd, input);
  },
});
