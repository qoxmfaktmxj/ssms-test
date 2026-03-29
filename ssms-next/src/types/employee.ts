import { z } from "zod";

export const employeeStatusSchema = z.enum(["ACTIVE", "INACTIVE", "LEAVE"]);
export const employeeActionTypeSchema = z.enum([
  "updateStatus",
  "delete",
  "export",
]);
export const exportFormatSchema = z.enum(["csv", "xlsx"]);

export const loginSchema = z.object({
  enterCd: z.string().trim().min(1),
  sabun: z.string().trim().min(1),
  password: z.string().min(1),
});

export const employeeSortFieldSchema = z.enum([
  "employeeId",
  "name",
  "orgNm",
  "jikweeNm",
  "status",
  "joinDate",
  "email",
]);

export const getEmployeesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(10).max(100).default(50),
  search: z.string().trim().optional(),
  keyword: z.string().trim().optional(),
  orgCd: z.string().trim().optional(),
  orgNm: z.string().trim().optional(),
  status: employeeStatusSchema.optional(),
  sortBy: employeeSortFieldSchema.optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const getAllMatchingIdsSchema = getEmployeesSchema.pick({
  search: true,
  keyword: true,
  orgCd: true,
  orgNm: true,
  status: true,
});

export const bulkUpdateStatusSchema = z.object({
  employeeIds: z.array(z.string().trim().min(1)).min(1).max(10_000),
  newStatus: employeeStatusSchema,
  mode: z.enum(["sync", "async"]).default("sync"),
});

export const bulkDeleteSchema = z.object({
  employeeIds: z.array(z.string().trim().min(1)).min(1).max(10_000),
  mode: z.enum(["sync", "async"]).default("sync"),
});

export const exportEmployeesSchema = z.object({
  employeeIds: z.array(z.string().trim().min(1)).min(1).max(10_000),
  format: exportFormatSchema.default("xlsx"),
  mode: z.enum(["sync", "async"]).default("sync"),
});

export type EmployeeRecord = {
  id: string;
  enterCd: string;
  employeeId: string;
  name: string;
  orgCd: string | null;
  orgNm: string | null;
  jikweeNm: string | null;
  status: "ACTIVE" | "INACTIVE" | "LEAVE";
  joinDate: Date | null;
  leaveDate: Date | null;
  phone: string | null;
  email: string | null;
  companyId: string | null;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type EmployeesPageResult = {
  employees: EmployeeRecord[];
  total: number;
  page: number;
  pageSize: number;
  keyword?: string;
  orgNm?: string;
  status?: EmployeeRecord["status"];
  sortBy?: EmployeeSortField;
  sortOrder?: "asc" | "desc";
};

export type EmployeeSortField = z.infer<typeof employeeSortFieldSchema>;
export type EmployeeActionType = z.infer<typeof employeeActionTypeSchema>;
export type EmployeeExportFormat = z.infer<typeof exportFormatSchema>;

export type BulkUpdateResult = {
  updatedCount?: number;
  deletedCount?: number;
  failedIds?: string[];
  failedCount?: number;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "PARTIAL";
  mode?: "sync" | "async";
  jobId?: string;
};

export type EmployeeExportResult = {
  filename: string;
  contentType: string;
  contentBase64: string;
  rowCount: number;
  mode?: "sync" | "async";
  status?: "QUEUED" | "COMPLETED";
  jobId?: string;
};

export type GetEmployeesInput = z.infer<typeof getEmployeesSchema>;
export type GetAllMatchingIdsInput = z.infer<typeof getAllMatchingIdsSchema>;
export type BulkUpdateStatusInput = z.infer<typeof bulkUpdateStatusSchema>;
export type BulkDeleteInput = z.infer<typeof bulkDeleteSchema>;
export type ExportEmployeesInput = z.infer<typeof exportEmployeesSchema>;
