import type { Prisma } from "@prisma/client";
import { PgBoss } from "pg-boss";

import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import {
  exportEmployeesByIds,
  runBulkDelete,
  runBulkStatusUpdate,
} from "@/lib/employees";
import type {
  BulkDeleteInput,
  BulkUpdateStatusInput,
  EmployeeExportFormat,
} from "@/types/employee";

export const BULK_UPDATE_STATUS = "BATCH_UPDATE_STATUS";
export const BULK_DELETE = "BATCH_DELETE";
export const BATCH_EXPORT = "BATCH_EXPORT";
export const JOB_QUEUE_NAMES = [
  BULK_UPDATE_STATUS,
  BULK_DELETE,
  BATCH_EXPORT,
] as const;

export type BulkQueueName = (typeof JOB_QUEUE_NAMES)[number];

type BulkJobPayload = {
  bulkJobId: string;
};

let boss: PgBoss | null = null;
let initialized = false;
let initializing: Promise<PgBoss> | null = null;
let bossErrorHandler: ((error: Error) => void) | null = null;

function getNewStatus(params: Prisma.JsonValue | null) {
  if (
    typeof params === "object" &&
    params &&
    "newStatus" in params &&
    typeof params.newStatus === "string"
  ) {
    return params.newStatus as BulkUpdateStatusInput["newStatus"];
  }

  return "ACTIVE";
}

function getExportFormat(params: Prisma.JsonValue | null) {
  if (
    typeof params === "object" &&
    params &&
    "format" in params &&
    typeof params.format === "string" &&
    (params.format === "csv" || params.format === "xlsx")
  ) {
    return params.format as EmployeeExportFormat;
  }

  return "xlsx";
}

async function closeJob(
  bulkJobId: string,
  data: Prisma.BulkJobUpdateInput,
) {
  await prisma.bulkJob.update({
    where: { id: bulkJobId },
    data: {
      completedAt: new Date(),
      ...data,
    },
  });
}

function toErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

async function handleUpdateStatusJob(job: Awaited<ReturnType<typeof prisma.bulkJob.findUnique>>) {
  if (!job) {
    return;
  }

  const result = await runBulkStatusUpdate(prisma as never, job.enterCd, {
    employeeIds: job.targetIds,
    newStatus: getNewStatus(job.params),
  });

  await closeJob(job.id, {
    status: result.status,
    processedCount: result.updatedCount + result.failedCount,
    failedCount: result.failedCount,
    failedIds: result.failedIds,
    result: {
      updatedCount: result.updatedCount,
      action: "updateStatus",
    } as Prisma.InputJsonValue,
  });
}

async function handleDeleteJob(job: Awaited<ReturnType<typeof prisma.bulkJob.findUnique>>) {
  if (!job) {
    return;
  }

  const result = await runBulkDelete(prisma as never, job.enterCd, {
    employeeIds: job.targetIds,
  } satisfies Pick<BulkDeleteInput, "employeeIds">);

  await closeJob(job.id, {
    status: result.status,
    processedCount: result.deletedCount,
    failedCount: 0,
    failedIds: [],
    result: {
      deletedCount: result.deletedCount,
      action: "delete",
    } as Prisma.InputJsonValue,
  });
}

async function handleExportJob(job: Awaited<ReturnType<typeof prisma.bulkJob.findUnique>>) {
  if (!job) {
    return;
  }

  const result = await exportEmployeesByIds(
    prisma as never,
    job.enterCd,
    job.targetIds,
    getExportFormat(job.params),
  );

  await closeJob(job.id, {
    status: "COMPLETED",
    processedCount: result.rowCount,
    failedCount: 0,
    failedIds: [],
    result: result as unknown as Prisma.InputJsonValue,
  });
}

async function handleBulkJob({ bulkJobId }: BulkJobPayload) {
  const job = await prisma.bulkJob.findUnique({
    where: { id: bulkJobId },
  });

  if (!job || job.status === "COMPLETED") {
    return;
  }

  await prisma.bulkJob.update({
    where: { id: bulkJobId },
    data: {
      status: "RUNNING",
      error: null,
    },
  });

  try {
    if (job.jobType === BULK_UPDATE_STATUS) {
      await handleUpdateStatusJob(job);
    } else if (job.jobType === BULK_DELETE) {
      await handleDeleteJob(job);
    } else if (job.jobType === BATCH_EXPORT) {
      await handleExportJob(job);
    } else {
      throw new Error(`Unsupported job type: ${job.jobType}`);
    }

    const user = await prisma.user.findUnique({
      where: {
        enterCd_sabun: {
          enterCd: job.enterCd,
          sabun: job.createdBy,
        },
      },
    });

    if (user) {
      await audit({
        enterCd: job.enterCd,
        userId: user.id,
        action: "BULK_ACTION",
        resource: "Employee",
        resourceIds: job.targetIds,
        details: {
          mode: "async",
          jobType: job.jobType,
        },
      });
    }
  } catch (error) {
    await closeJob(job.id, {
      status: "FAILED",
      error:
        error instanceof Error
          ? error.message
          : "Unknown async job failure",
    });
  }
}

async function ensureQueue(runningBoss: PgBoss, queueName: BulkQueueName) {
  const queue = await runningBoss.getQueue(queueName);

  if (queue) {
    return;
  }

  await runningBoss.createQueue(queueName);
  console.info(`[jobs] Created queue ${queueName}`);
}

async function ensureQueues(runningBoss: PgBoss) {
  for (const queueName of JOB_QUEUE_NAMES) {
    await ensureQueue(runningBoss, queueName);
  }
}

async function registerWorkers(runningBoss: PgBoss) {
  const workerIds = await Promise.all([
    runningBoss.work(BULK_UPDATE_STATUS, async (jobs) => {
      for (const job of jobs) {
        await handleBulkJob(job.data as BulkJobPayload);
      }
    }),
    runningBoss.work(BULK_DELETE, async (jobs) => {
      for (const job of jobs) {
        await handleBulkJob(job.data as BulkJobPayload);
      }
    }),
    runningBoss.work(BATCH_EXPORT, async (jobs) => {
      for (const job of jobs) {
        await handleBulkJob(job.data as BulkJobPayload);
      }
    }),
  ]);

  console.info(
    `[jobs] Registered ${workerIds.length} workers for ${JOB_QUEUE_NAMES.join(", ")}`,
  );
}

async function buildBoss() {
  const runningBoss = new PgBoss({
    connectionString: env.DATABASE_URL,
    schema: env.PGBOSS_SCHEMA,
  });

  bossErrorHandler = (error) => {
    console.error("[jobs] pg-boss runtime error", error);
  };
  runningBoss.on("error", bossErrorHandler);

  try {
    await runningBoss.start();
    console.info(`[jobs] PgBoss started with schema ${env.PGBOSS_SCHEMA}`);
    await ensureQueues(runningBoss);
    await registerWorkers(runningBoss);
    console.info("[jobs] Queue bootstrap complete");
    return runningBoss;
  } catch (error) {
    if (bossErrorHandler) {
      runningBoss.off("error", bossErrorHandler);
      bossErrorHandler = null;
    }
    await runningBoss.stop().catch(() => undefined);
    throw new Error(
      `Failed to bootstrap async bulk jobs: ${toErrorMessage(
        error,
        "unknown queue bootstrap failure",
      )}`,
    );
  }
}

export async function initializeJobs() {
  if (initialized && boss) {
    return boss;
  }

  if (initializing) {
    return initializing;
  }

  initializing = buildBoss()
    .then((runningBoss) => {
      boss = runningBoss;
      initialized = true;
      return runningBoss;
    })
    .catch((error) => {
      boss = null;
      initialized = false;
      throw error;
    })
    .finally(() => {
      initializing = null;
    });

  return initializing;
}

export async function createBulkJob(input: {
  enterCd: string;
  jobType: BulkQueueName;
  targetIds: string[];
  params?: Record<string, unknown>;
  createdBy: string;
}) {
  const runningBoss = await initializeJobs();

  const bulkJob = await prisma.bulkJob.create({
    data: {
      enterCd: input.enterCd,
      jobType: input.jobType,
      targetIds: input.targetIds,
      totalCount: input.targetIds.length,
      createdBy: input.createdBy,
      params: (input.params ?? {}) as Prisma.InputJsonValue,
    },
  });

  try {
    const jobId = await runningBoss.send(input.jobType, {
      bulkJobId: bulkJob.id,
    });

    if (!jobId) {
      throw new Error(`Queue ${input.jobType} did not accept the job.`);
    }
  } catch (error) {
    await closeJob(bulkJob.id, {
      status: "FAILED",
      error: toErrorMessage(error, "Failed to enqueue async job"),
    });
    throw error;
  }

  return bulkJob;
}

export async function shutdownJobs() {
  const runningBoss = boss;
  boss = null;
  initialized = false;
  initializing = null;

  if (!runningBoss) {
    return;
  }

  if (bossErrorHandler) {
    runningBoss.off("error", bossErrorHandler);
    bossErrorHandler = null;
  }

  await runningBoss.stop();
}

export async function resetJobsForTests() {
  await shutdownJobs();
}
