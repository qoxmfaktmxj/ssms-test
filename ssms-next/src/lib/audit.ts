import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";

export type AuditPayload = {
  enterCd: string;
  userId: string;
  action: string;
  resource: string;
  resourceIds: string[];
  details?: Record<string, unknown> | null;
  ipAddress?: string;
  userAgent?: string;
};

export async function audit(entry: AuditPayload) {
  return prisma.auditLog.create({
    data: {
      enterCd: entry.enterCd,
      userId: entry.userId,
      action: entry.action,
      resource: entry.resource,
      resourceIds: entry.resourceIds,
      details: (entry.details ?? undefined) as Prisma.InputJsonValue | undefined,
      ipAddress: entry.ipAddress,
      userAgent: entry.userAgent,
    },
  });
}
