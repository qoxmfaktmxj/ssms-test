import { describe, expect, it } from "vitest";

import {
  bulkDeleteSchema,
  bulkUpdateStatusSchema,
  exportEmployeesSchema,
  getAllMatchingIdsSchema,
  getEmployeesSchema,
} from "@/types/employee";

describe("employee schemas", () => {
  it("defaults the employee list page to 1", () => {
    expect(getEmployeesSchema.parse({}).page).toBe(1);
  });

  it("defaults the employee list pageSize to 50", () => {
    expect(getEmployeesSchema.parse({}).pageSize).toBe(50);
  });

  it("accepts legacy keyword filters", () => {
    expect(getEmployeesSchema.parse({ keyword: "kim" }).keyword).toBe("kim");
  });

  it("accepts legacy orgNm filters", () => {
    expect(getEmployeesSchema.parse({ orgNm: "HR" }).orgNm).toBe("HR");
  });

  it("rejects unsupported sort fields", () => {
    expect(
      getEmployeesSchema.safeParse({
        sortBy: "createdAt",
      }).success,
    ).toBe(false);
  });

  it("keeps only filter fields for select-all requests", () => {
    const result = getAllMatchingIdsSchema.parse({
      keyword: "kim",
      orgNm: "HR",
      status: "ACTIVE",
    });

    expect(result).toEqual({
      keyword: "kim",
      orgNm: "HR",
      status: "ACTIVE",
    });
  });

  it("caps delete payloads at 10000 ids", () => {
    expect(
      bulkDeleteSchema.safeParse({
        employeeIds: Array.from({ length: 10001 }, (_, index) => String(index)),
      }).success,
    ).toBe(false);
  });

  it("defaults export requests to xlsx sync mode", () => {
    expect(
      exportEmployeesSchema.parse({
        employeeIds: ["ENT01-00001"],
      }),
    ).toEqual({
      employeeIds: ["ENT01-00001"],
      format: "xlsx",
      mode: "sync",
    });
  });

  it("rejects invalid export formats", () => {
    expect(
      exportEmployeesSchema.safeParse({
        employeeIds: ["ENT01-00001"],
        format: "pdf",
      }).success,
    ).toBe(false);
  });

  it("keeps status update mode defaulted to sync", () => {
    expect(
      bulkUpdateStatusSchema.parse({
        employeeIds: ["ENT01-00001"],
        newStatus: "ACTIVE",
      }).mode,
    ).toBe("sync");
  });
});
