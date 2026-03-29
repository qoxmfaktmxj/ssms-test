import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { createScopedPrisma } from "@/lib/scoped-prisma";

export async function GET(
  _: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Not authenticated",
        },
      },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const prisma = createScopedPrisma(session.user.enterCd, {
    userId: session.user.id,
  });
  const job = await prisma.bulkJob.findFirst({
    where: {
      id,
    },
  });

  if (!job) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Job not found",
        },
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      id: job.id,
      status: job.status,
      totalCount: job.totalCount,
      processedCount: job.processedCount,
      failedCount: job.failedCount,
      failedIds: job.failedIds,
      completedAt: job.completedAt,
      error: job.error,
      result: job.result,
    },
  });
}
