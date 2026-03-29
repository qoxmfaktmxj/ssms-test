// @vitest-environment node

import path from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe.sequential("jobs integration", () => {
  const originalSchema = process.env.PGBOSS_SCHEMA;
  const enterCd = `IT-${Date.now()}`;
  const employeeId = `${enterCd}-00001`;

  let prisma: typeof import("@/lib/db").prisma;
  let initializeJobs: typeof import("@/lib/jobs").initializeJobs;
  let resetJobsForTests: typeof import("@/lib/jobs").resetJobsForTests;
  let createBulkJob: typeof import("@/lib/jobs").createBulkJob;
  let BULK_UPDATE_STATUS: typeof import("@/lib/jobs").BULK_UPDATE_STATUS;

  beforeAll(async () => {
    process.loadEnvFile?.(path.resolve(process.cwd(), ".env"));
    process.env.PGBOSS_SCHEMA = `pgboss_wave0_${Date.now()}`;
    vi.resetModules();

    ({ prisma } = await import("@/lib/db"));
    ({
      initializeJobs,
      resetJobsForTests,
      createBulkJob,
      BULK_UPDATE_STATUS,
    } = await import("@/lib/jobs"));

    await prisma.employee.deleteMany({
      where: {
        enterCd,
      },
    });

    await prisma.bulkJob.deleteMany({
      where: {
        enterCd,
      },
    });

    await prisma.employee.create({
      data: {
        enterCd,
        employeeId,
        name: "Integration Employee",
        status: "ACTIVE",
      },
    });
  });

  afterAll(async () => {
    await resetJobsForTests();
    await prisma.bulkJob.deleteMany({
      where: {
        enterCd,
      },
    });
    await prisma.employee.deleteMany({
      where: {
        enterCd,
      },
    });
    if (process.env.PGBOSS_SCHEMA) {
      await prisma.$executeRawUnsafe(
        `DROP SCHEMA IF EXISTS "${process.env.PGBOSS_SCHEMA}" CASCADE`,
      );
    }
    process.env.PGBOSS_SCHEMA = originalSchema;
    await prisma.$disconnect();
  });

  it("bootstraps queues and completes a live async bulk update", async () => {
    const runningBoss = await initializeJobs();
    const queue = await runningBoss.getQueue(BULK_UPDATE_STATUS);

    expect(queue).toBeTruthy();

    const bulkJob = await createBulkJob({
      enterCd,
      jobType: BULK_UPDATE_STATUS,
      targetIds: [employeeId],
      params: {
        newStatus: "LEAVE",
      },
      createdBy: "integration",
    });

    let completedJob = await prisma.bulkJob.findUnique({
      where: { id: bulkJob.id },
    });

    for (let attempt = 0; attempt < 40; attempt += 1) {
      if (
        completedJob?.status === "COMPLETED" ||
        completedJob?.status === "FAILED" ||
        completedJob?.status === "PARTIAL"
      ) {
        break;
      }

      await wait(250);
      completedJob = await prisma.bulkJob.findUnique({
        where: { id: bulkJob.id },
      });
    }

    expect(completedJob?.status).toBe("COMPLETED");
    expect(completedJob?.processedCount).toBe(1);
    expect(completedJob?.failedCount).toBe(0);

    const updatedEmployee = await prisma.employee.findUnique({
      where: {
        enterCd_employeeId: {
          enterCd,
          employeeId,
        },
      },
    });

    expect(updatedEmployee?.status).toBe("LEAVE");
  });
});
