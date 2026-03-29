import { audit } from "@/lib/audit";
import { createAction } from "@/lib/create-action";
import { runBulkDelete } from "@/lib/employees";
import { BULK_DELETE, createBulkJob } from "@/lib/jobs";
import { bulkDeleteSchema } from "@/types/employee";

export const POST = createAction({
  schema: bulkDeleteSchema,
  handler: async (input, { request, session, prisma }) => {
    if (input.mode === "async") {
      const job = await createBulkJob({
        enterCd: session.user.enterCd,
        createdBy: session.user.sabun,
        jobType: BULK_DELETE,
        targetIds: input.employeeIds,
      });

      await audit({
        enterCd: session.user.enterCd,
        userId: session.user.id,
        action: "BULK_ACTION",
        resource: "Employee",
        resourceIds: input.employeeIds,
        details: {
          mode: input.mode,
          action: "delete",
          jobId: job.id,
        },
        ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
        userAgent: request.headers.get("user-agent") ?? undefined,
      });

      return {
        mode: "async" as const,
        jobId: job.id,
        status: job.status,
      };
    }

    const result = await runBulkDelete(prisma, session.user.enterCd, input);

    await audit({
      enterCd: session.user.enterCd,
      userId: session.user.id,
      action: "BULK_ACTION",
      resource: "Employee",
      resourceIds: input.employeeIds,
      details: {
        mode: input.mode,
        action: "delete",
        deletedCount: result.deletedCount,
      },
      ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    return {
      mode: "sync" as const,
      ...result,
    };
  },
});
