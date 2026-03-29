import { describe, expect, it } from "vitest";

import {
  buildEmployeeCsv,
  buildEmployeeWhere,
  exportEmployeesByIds,
  getAllMatchingEmployeeIds,
  getEmployeesPage,
  runBulkDelete,
} from "@/lib/employees";
import type { EmployeeRecord } from "@/types/employee";

const records: EmployeeRecord[] = [
  {
    id: "1",
    enterCd: "ENT01",
    employeeId: "ENT01-00001",
    name: "홍길동",
    orgCd: "ORG-HR",
    orgNm: "HR",
    jikweeNm: "Manager",
    status: "ACTIVE",
    joinDate: new Date("2024-01-01"),
    leaveDate: null,
    phone: "010-0000-0001",
    email: "hong@test.local",
    companyId: null,
    note: null,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    enterCd: "ENT01",
    employeeId: "ENT01-00002",
    name: "김,영희",
    orgCd: "ORG-ENG",
    orgNm: "Engineering",
    jikweeNm: "Senior",
    status: "INACTIVE",
    joinDate: new Date("2024-01-02"),
    leaveDate: null,
    phone: "010-0000-0002",
    email: "kim@test.local",
    companyId: null,
    note: "\"quoted\"",
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-02"),
  },
];

describe("employee export and query helpers", () => {
  it("builds a scoped filter using keyword and orgNm", () => {
    expect(
      buildEmployeeWhere("ENT01", {
        page: 1,
        pageSize: 50,
        keyword: "hong",
        orgNm: "HR",
        sortBy: "employeeId",
        sortOrder: "asc",
      }),
    ).toMatchObject({
      AND: [
        {
          OR: expect.any(Array),
          orgNm: {
            contains: "HR",
            mode: "insensitive",
          },
        },
        { enterCd: "ENT01" },
      ],
    });
  });

  it("renders csv headers in the approved order", () => {
    const csv = buildEmployeeCsv(records);
    expect(csv.split("\n")[0]).toBe(
      "사번,이름,부서,직위,상태,이메일,연락처",
    );
  });

  it("escapes commas and quotes in csv rows", () => {
    const csv = buildEmployeeCsv(records);
    expect(csv).toContain("\"김,영희\"");
  });

  it("uses employeeId ascending as the default sort", async () => {
    const client = {
      employee: {
        findMany: async () => records,
        count: async () => 2,
        updateMany: async () => ({ count: 0 }),
      },
    };

    const result = await getEmployeesPage(client, "ENT01", {
      page: 1,
      pageSize: 50,
      keyword: "",
    });

    expect(result.sortBy).toBe("employeeId");
    expect(result.sortOrder).toBe("asc");
  });

  it("returns matching ids in ascending order", async () => {
    const client = {
      employee: {
        findMany: async () => [
          { employeeId: "ENT01-00001" },
          { employeeId: "ENT01-00002" },
        ],
        updateMany: async () => ({ count: 0 }),
      },
    };

    await expect(
      getAllMatchingEmployeeIds(client, "ENT01", {
        keyword: "ENT01",
      }),
    ).resolves.toEqual(["ENT01-00001", "ENT01-00002"]);
  });

  it("deletes selected employees as a completed operation", async () => {
    const client = {
      employee: {
        findMany: async () => [],
        updateMany: async () => ({ count: 0 }),
        deleteMany: async () => ({ count: 2 }),
      },
    };

    await expect(
      runBulkDelete(client, "ENT01", {
        employeeIds: ["ENT01-00001", "ENT01-00002"],
      }),
    ).resolves.toEqual({
      deletedCount: 2,
      status: "COMPLETED",
    });
  });

  it("exports csv files with metadata", async () => {
    const client = {
      employee: {
        findMany: async () => records,
        updateMany: async () => ({ count: 0 }),
      },
    };

    const result = await exportEmployeesByIds(
      client,
      "ENT01",
      records.map((record) => record.employeeId),
      "csv",
    );

    expect(result.filename.endsWith(".csv")).toBe(true);
    expect(result.contentType).toContain("text/csv");
    expect(result.rowCount).toBe(2);
  });

  it("exports xlsx files with metadata", async () => {
    const client = {
      employee: {
        findMany: async () => records,
        updateMany: async () => ({ count: 0 }),
      },
    };

    const result = await exportEmployeesByIds(
      client,
      "ENT01",
      records.map((record) => record.employeeId),
      "xlsx",
    );

    expect(result.filename.endsWith(".xlsx")).toBe(true);
    expect(result.contentType).toContain(
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    expect(result.contentBase64.length).toBeGreaterThan(10);
  });
});
