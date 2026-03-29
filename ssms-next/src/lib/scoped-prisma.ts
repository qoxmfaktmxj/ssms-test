import { prisma } from "@/lib/db";
import { buildScopedWhere } from "@/lib/utils";

type ActorContext = {
  userId: string;
  ipAddress?: string;
  userAgent?: string;
};

type QueryArgs = Record<string, unknown> & {
  where?: Record<string, unknown>;
  data?: Record<string, unknown> | Array<Record<string, unknown>>;
};

export function forceEnterCdOnData(
  data: QueryArgs["data"],
  enterCd: string,
): QueryArgs["data"] {
  if (Array.isArray(data)) {
    return data.map((item) => ({ ...item, enterCd }));
  }

  if (data && typeof data === "object") {
    return { ...data, enterCd };
  }

  return data;
}

function isWriteOperation(operation: string) {
  return [
    "create",
    "createMany",
    "update",
    "updateMany",
    "delete",
    "deleteMany",
    "upsert",
  ].includes(operation);
}

export function createScopedPrisma(enterCd: string, actor?: ActorContext) {
  return prisma.$extends({
    query: {
      $allModels: {
        async $allOperations({
          model,
          operation,
          args,
          query,
        }: {
          model?: string;
          operation: string;
          args: QueryArgs;
          query: (args: QueryArgs) => Promise<unknown>;
        }) {
          const nextArgs: QueryArgs = { ...((args ?? {}) as QueryArgs) };

          if (
            [
              "findUnique",
              "findFirst",
              "findMany",
              "count",
              "aggregate",
              "groupBy",
              "update",
              "updateMany",
              "delete",
              "deleteMany",
              "upsert",
            ].includes(operation)
          ) {
            nextArgs.where = buildScopedWhere(enterCd, nextArgs.where);
          }

          if (["create", "createMany", "update", "updateMany"].includes(operation)) {
            nextArgs.data = forceEnterCdOnData(nextArgs.data, enterCd);
          }

          if (operation === "upsert") {
            nextArgs.create = forceEnterCdOnData(
              nextArgs.create as QueryArgs["data"],
              enterCd,
            ) as QueryArgs["create"];
            nextArgs.update = forceEnterCdOnData(
              nextArgs.update as QueryArgs["data"],
              enterCd,
            ) as QueryArgs["update"];
          }

          const result = await query(nextArgs);

          if (
            actor &&
            model &&
            model !== "AuditLog" &&
            isWriteOperation(operation)
          ) {
            await prisma.auditLog.create({
              data: {
                enterCd,
                userId: actor.userId,
                action: operation.toUpperCase(),
                resource: model,
                resourceIds: [],
                details: {
                  operation,
                },
                ipAddress: actor.ipAddress,
                userAgent: actor.userAgent,
              },
            });
          }

          return result;
        },
      },
    },
  });
}

export type ScopedPrismaClient = ReturnType<typeof createScopedPrisma>;
