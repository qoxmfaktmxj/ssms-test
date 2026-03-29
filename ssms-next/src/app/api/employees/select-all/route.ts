import { NextRequest } from "next/server";

import { createAction } from "@/lib/create-action";
import { getAllMatchingEmployeeIds } from "@/lib/employees";
import { getAllMatchingIdsSchema } from "@/types/employee";

export const GET = createAction({
  schema: getAllMatchingIdsSchema,
  getInput: async (request: NextRequest) =>
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  handler: async (input, { session, prisma }) => {
    const ids = await getAllMatchingEmployeeIds(
      prisma,
      session.user.enterCd,
      input,
    );

    return {
      ids,
      count: ids.length,
    };
  },
});
