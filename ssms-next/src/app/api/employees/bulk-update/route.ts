import { audit } from "@/lib/audit";
import { createAction } from "@/lib/create-action";
import { runBulkStatusUpdate } from "@/lib/employees";
import { createBulkJob } from "@/lib/jobs";
import { createScopedPrisma } from "@/lib/scoped-prisma";
import { bulkUpdateStatusSchema } from "@/types/employee";

export const POST = createAction({
  schema: bulkUpdateStatusSchema,
  handler: async (input, { request, session }) => {
    if (input.mode === "async") {
      const job = await createBulkJob({
        enterCd: session.user.enterCd,
        createdBy: session.user.sabun,
        jobType: "BATCH_UPDATE_STATUS",
        targetIds: input.employeeIds,
        params: {
          newStatus: input.newStatus,
        },
      });

      await audit({
        enterCd: session.user.enterCd,
        userId: session.user.id,
        action: "BULK_ACTION",
        resource: "Employee",
        resourceIds: input.employeeIds,
        details: {
          mode: input.mode,
          jobId: job.id,
          newStatus: input.newStatus,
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

    const scopedPrisma = createScopedPrisma(session.user.enterCd, {
      userId: session.user.id,
    });

    const result = await runBulkStatusUpdate(
      scopedPrisma,
      session.user.enterCd,
      input,
    );

    await audit({
      enterCd: session.user.enterCd,
      userId: session.user.id,
      action: "BULK_ACTION",
      resource: "Employee",
      resourceIds: input.employeeIds,
      details: {
        mode: input.mode,
        newStatus: input.newStatus,
        updatedCount: result.updatedCount,
        failedCount: result.failedCount,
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
