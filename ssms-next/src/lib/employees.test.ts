import { describe, expect, it, vi } from "vitest";

import { buildEmployeeWhere, runBulkStatusUpdate } from "@/lib/employees";
import {
  bulkUpdateStatusSchema,
  getEmployeesSchema,
} from "@/types/employee";

describe("employee foundation schemas", () => {
  it("injects tenant scoping into employee filters", () => {
    expect(
      buildEmployeeWhere("ENT01", {
        page: 1,
        pageSize: 50,
        search: "kim",
        status: "ACTIVE",
      }),
    ).toMatchObject({
      AND: [
        {
          status: "ACTIVE",
          OR: expect.any(Array),
        },
        {
          enterCd: "ENT01",
        },
      ],
    });
  });

  it("rejects unsupported sort columns", () => {
    const result = getEmployeesSchema.safeParse({
      page: 1,
      pageSize: 50,
      sortBy: "createdAt",
    });

    expect(result.success).toBe(false);
  });

  it("caps bulk payloads at 10000 ids", () => {
    const result = bulkUpdateStatusSchema.safeParse({
      employeeIds: Array.from({ length: 10001 }, (_, index) => `${index}`),
      newStatus: "ACTIVE",
      mode: "async",
    });

    expect(result.success).toBe(false);
  });

  it("reports partial failures when some selected ids do not exist", async () => {
    const client = {
      employee: {
        findMany: vi.fn().mockResolvedValue([
          { employeeId: "ENT01-00001" },
          { employeeId: "ENT01-00002" },
        ]),
        updateMany: vi.fn().mockResolvedValue({ count: 2 }),
      },
    } as const;

    await expect(
      runBulkStatusUpdate(client as never, "ENT01", {
        employeeIds: ["ENT01-00001", "ENT01-00002", "ENT01-99999"],
        newStatus: "INACTIVE",
      }),
    ).resolves.toEqual({
      updatedCount: 2,
      failedIds: ["ENT01-99999"],
      failedCount: 1,
      status: "PARTIAL",
    });
  });
});
