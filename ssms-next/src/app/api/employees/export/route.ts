import { audit } from "@/lib/audit";
import { createAction } from "@/lib/create-action";
import { exportEmployeesByIds } from "@/lib/employees";
import { BATCH_EXPORT, createBulkJob } from "@/lib/jobs";
import { exportEmployeesSchema } from "@/types/employee";

export const POST = createAction({
  schema: exportEmployeesSchema,
  handler: async (input, { request, session, prisma }) => {
    if (input.mode === "async") {
      const job = await createBulkJob({
        enterCd: session.user.enterCd,
        createdBy: session.user.sabun,
        jobType: BATCH_EXPORT,
        targetIds: input.employeeIds,
        params: {
          format: input.format,
        },
      });

      await audit({
        enterCd: session.user.enterCd,
        userId: session.user.id,
        action: "BULK_EXPORT",
        resource: "Employee",
        resourceIds: input.employeeIds,
        details: {
          mode: input.mode,
          format: input.format,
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

    const result = await exportEmployeesByIds(
      prisma,
      session.user.enterCd,
      input.employeeIds,
      input.format,
    );

    await audit({
      enterCd: session.user.enterCd,
      userId: session.user.id,
      action: "BULK_EXPORT",
      resource: "Employee",
      resourceIds: input.employeeIds,
      details: {
        mode: input.mode,
        format: input.format,
        rowCount: result.rowCount,
      },
      ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    return {
      mode: "sync" as const,
      status: "COMPLETED" as const,
      ...result,
    };
  },
});
