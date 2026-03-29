import ExcelJS from "exceljs";

import type { EmployeeRecord } from "@/types/employee";
import { buildScopedWhere } from "@/lib/utils";
import type {
  BulkDeleteInput,
  BulkUpdateStatusInput,
  EmployeeExportFormat,
  EmployeeExportResult,
  EmployeeSortField,
  GetAllMatchingIdsInput,
  GetEmployeesInput,
} from "@/types/employee";

type EmployeeQueryClient = {
  employee: {
    findMany: (args: any) => Promise<any[]>;
    count?: (args: any) => Promise<any>;
    updateMany: (args: any) => Promise<{ count: number }>;
    deleteMany?: (args: any) => Promise<{ count: number }>;
  };
};

const DEFAULT_SORT: {
  sortBy: EmployeeSortField;
  sortOrder: "asc" | "desc";
} = {
  sortBy: "employeeId",
  sortOrder: "asc",
};

export const employeeExportColumns = [
  { key: "employeeId", title: "사번" },
  { key: "name", title: "이름" },
  { key: "orgNm", title: "부서" },
  { key: "jikweeNm", title: "직위" },
  { key: "status", title: "상태" },
  { key: "email", title: "이메일" },
  { key: "phone", title: "연락처" },
] as const;

function getKeyword(input: GetEmployeesInput | GetAllMatchingIdsInput) {
  return input.keyword?.trim() || input.search?.trim() || "";
}

function getSort(input: Pick<GetEmployeesInput, "sortBy" | "sortOrder">) {
  return {
    sortBy: input.sortBy ?? DEFAULT_SORT.sortBy,
    sortOrder: input.sortOrder ?? DEFAULT_SORT.sortOrder,
  };
}

function normalizeEmployeeRecord(employee: any): EmployeeRecord {
  return {
    ...employee,
    status: employee.status as EmployeeRecord["status"],
  };
}

function escapeCsv(value: unknown) {
  const normalized = value == null ? "" : String(value);
  if (normalized.includes(",") || normalized.includes("\"") || normalized.includes("\n")) {
    return `"${normalized.replaceAll("\"", "\"\"")}"`;
  }
  return normalized;
}

export function buildSearchWhere(input: GetEmployeesInput | GetAllMatchingIdsInput) {
  const keyword = getKeyword(input);

  if (!keyword) {
    return {};
  }

  return {
    OR: [
      { name: { contains: keyword, mode: "insensitive" as const } },
      { employeeId: { contains: keyword, mode: "insensitive" as const } },
      { email: { contains: keyword, mode: "insensitive" as const } },
    ],
  };
}

export function buildEmployeeWhere(
  enterCd: string,
  input: GetEmployeesInput | GetAllMatchingIdsInput,
) {
  return buildScopedWhere(enterCd, {
    ...buildSearchWhere(input),
    ...(input.orgCd ? { orgCd: input.orgCd } : {}),
    ...(input.orgNm
      ? {
          orgNm: { contains: input.orgNm, mode: "insensitive" as const },
        }
      : {}),
    ...(input.status ? { status: input.status } : {}),
  });
}

export async function getEmployeesPage(
  prisma: EmployeeQueryClient,
  enterCd: string,
  input: GetEmployeesInput,
) {
  const where = buildEmployeeWhere(enterCd, input);
  const sort = getSort(input);

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      orderBy: { [sort.sortBy]: sort.sortOrder },
    }),
    prisma.employee.count?.({ where }) ?? Promise.resolve(0),
  ]);

  return {
    employees: employees.map(normalizeEmployeeRecord),
    total: Number(total),
    page: input.page,
    pageSize: input.pageSize,
    keyword: getKeyword(input) || undefined,
    orgNm: input.orgNm,
    status: input.status,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  };
}

export async function getAllMatchingEmployeeIds(
  prisma: EmployeeQueryClient,
  enterCd: string,
  input: GetAllMatchingIdsInput,
) {
  const where = buildEmployeeWhere(enterCd, input);
  const items = await prisma.employee.findMany({
    where,
    select: {
      employeeId: true,
    },
    orderBy: {
      employeeId: "asc",
    },
  });

  return items.map((item: { employeeId: string }) => item.employeeId);
}

export async function getEmployeesByIds(
  prisma: EmployeeQueryClient,
  enterCd: string,
  employeeIds: string[],
) {
  const items = await prisma.employee.findMany({
    where: buildScopedWhere(enterCd, {
      employeeId: {
        in: employeeIds,
      },
    }),
    orderBy: {
      employeeId: "asc",
    },
  });

  return items.map(normalizeEmployeeRecord);
}

export async function runBulkStatusUpdate(
  prisma: EmployeeQueryClient,
  enterCd: string,
  input: Pick<BulkUpdateStatusInput, "employeeIds" | "newStatus">,
) {
  const existing = await prisma.employee.findMany({
    where: buildScopedWhere(enterCd, {
      employeeId: {
        in: input.employeeIds,
      },
    }),
    select: {
      employeeId: true,
    },
  });

  const existingIds = new Set(
    existing.map((employee: { employeeId: string }) => employee.employeeId),
  );
  const missingIds = input.employeeIds.filter((id) => !existingIds.has(id));

  const updated = await prisma.employee.updateMany({
    where: buildScopedWhere(enterCd, {
      employeeId: {
        in: input.employeeIds,
      },
    }),
    data: {
      status: input.newStatus,
    },
  });

  return {
    updatedCount: updated.count,
    failedIds: missingIds,
    failedCount: missingIds.length,
    status:
      missingIds.length > 0 && updated.count > 0
        ? "PARTIAL"
        : missingIds.length > 0
          ? "FAILED"
          : "COMPLETED",
  } as const;
}

export async function runBulkDelete(
  prisma: EmployeeQueryClient,
  enterCd: string,
  input: Pick<BulkDeleteInput, "employeeIds">,
) {
  const deleted = await prisma.employee.deleteMany?.({
    where: buildScopedWhere(enterCd, {
      employeeId: {
        in: input.employeeIds,
      },
    }),
  });

  return {
    deletedCount: deleted?.count ?? 0,
    status: "COMPLETED",
  } as const;
}

export function buildEmployeeCsv(records: EmployeeRecord[]) {
  const header = employeeExportColumns.map((column) => column.title).join(",");
  const rows = records.map((record) =>
    employeeExportColumns
      .map((column) => escapeCsv(record[column.key] ?? ""))
      .join(","),
  );

  return [header, ...rows].join("\n");
}

async function buildEmployeeWorkbook(records: EmployeeRecord[]) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Employees");

  worksheet.columns = employeeExportColumns.map((column) => ({
    header: column.title,
    key: column.key,
    width: column.key === "email" ? 28 : 18,
  }));

  records.forEach((record) => {
    worksheet.addRow({
      employeeId: record.employeeId,
      name: record.name,
      orgNm: record.orgNm ?? "",
      jikweeNm: record.jikweeNm ?? "",
      status: record.status,
      email: record.email ?? "",
      phone: record.phone ?? "",
    });
  });

  worksheet.getRow(1).font = { bold: true };
  return workbook.xlsx.writeBuffer();
}

export async function exportEmployeesByIds(
  prisma: EmployeeQueryClient,
  enterCd: string,
  employeeIds: string[],
  format: EmployeeExportFormat,
): Promise<EmployeeExportResult> {
  const records = await getEmployeesByIds(prisma, enterCd, employeeIds);
  const timestamp = new Date().toISOString().replaceAll(/[:.]/g, "-");

  if (format === "csv") {
    const csv = buildEmployeeCsv(records);
    return {
      filename: `employees-${timestamp}.csv`,
      contentType: "text/csv;charset=utf-8",
      contentBase64: Buffer.from(csv, "utf8").toString("base64"),
      rowCount: records.length,
    };
  }

  const workbook = await buildEmployeeWorkbook(records);
  return {
    filename: `employees-${timestamp}.xlsx`,
    contentType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    contentBase64: Buffer.from(workbook).toString("base64"),
    rowCount: records.length,
  };
}
