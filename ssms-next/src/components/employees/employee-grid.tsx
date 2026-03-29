"use client";

import { ArrowDown, ArrowUp, CheckSquare } from "lucide-react";
import type { ReactElement } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHeader,
  TableHeaderCell,
  type TableColumn,
  type TableHeaderCellProps,
} from "@vibe/core";

import type { EmployeeRecord, EmployeeSortField } from "@/types/employee";

type SortableColumn = {
  key: EmployeeSortField;
  label: string;
  width: number | `${number}px` | `${number}%` | `${number}fr`;
};

const sortableColumns: SortableColumn[] = [
  { key: "employeeId", label: "사번", width: "1.2fr" },
  { key: "name", label: "이름", width: "1fr" },
  { key: "orgNm", label: "부서", width: "1fr" },
  { key: "jikweeNm", label: "직위", width: "0.9fr" },
  { key: "status", label: "상태", width: "0.9fr" },
  { key: "email", label: "이메일", width: "1.4fr" },
];

const tableColumns: TableColumn[] = [
  { id: "select", title: "선택", width: 56 },
  ...sortableColumns.map((column) => ({
    id: column.key,
    title: column.label,
    width: column.width,
  })),
];

function toCssWidth(width: TableColumn["width"]) {
  if (!width) {
    return "1fr";
  }

  if (typeof width === "number") {
    return `${width}px`;
  }

  if (typeof width === "string") {
    return width;
  }

  return typeof width.min === "number" ? `${width.min}px` : width.min;
}

const rowGridTemplateColumns = tableColumns
  .map((column) => toCssWidth(column.width))
  .join(" ");

type EmployeeGridProps = {
  rows: EmployeeRecord[];
  totalCount: number;
  loading: boolean;
  selectedIds: Set<string>;
  activeRowIndex: number;
  allCurrentPageSelected: boolean;
  sortBy: EmployeeSortField;
  sortOrder: "asc" | "desc";
  onSortChange: (field: EmployeeSortField) => void;
  onTogglePage: () => void;
  onToggleRow: (employeeId: string, index: number) => void;
  onRowKeyDown: (
    index: number,
    employeeId: string,
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => void;
  onRowFocus: (index: number) => void;
  onCopyEmployeeId: (employeeId: string) => void;
  rowRef: (index: number, node: HTMLDivElement | null) => void;
};

function SortLabel({
  active,
  label,
  order,
}: {
  active: boolean;
  label: string;
  order: "asc" | "desc";
}) {
  return (
    <span className="inline-flex items-center gap-1">
      <span>{label}</span>
      {active ? (
        order === "asc" ? (
          <ArrowUp className="h-3.5 w-3.5" />
        ) : (
          <ArrowDown className="h-3.5 w-3.5" />
        )
      ) : null}
    </span>
  );
}

export function EmployeeGrid({
  rows,
  totalCount,
  loading,
  selectedIds,
  activeRowIndex,
  allCurrentPageSelected,
  sortBy,
  sortOrder,
  onSortChange,
  onTogglePage,
  onToggleRow,
  onRowKeyDown,
  onRowFocus,
  onCopyEmployeeId,
  rowRef,
}: EmployeeGridProps) {
  const headerCells: ReactElement<TableHeaderCellProps>[] = [
    <TableHeaderCell
      id="select"
      key="select"
      title={
        <button
          aria-label={
            allCurrentPageSelected
              ? "현재 페이지 선택 해제"
              : "현재 페이지 전체 선택"
          }
          className="inline-flex h-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] px-2 text-[var(--foreground)] hover:bg-[var(--muted)]"
          onClick={onTogglePage}
          type="button"
        >
          <CheckSquare className="h-4 w-4" />
        </button>
      }
    />,
    ...sortableColumns.map((column) => (
      <TableHeaderCell
        id={column.key}
        key={column.key}
        title={
          <button
            aria-label={column.label}
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-1 py-0.5 text-left hover:bg-[var(--muted)]"
            onClick={() => onSortChange(column.key)}
            type="button"
          >
            <SortLabel
              active={sortBy === column.key}
              label={column.label}
              order={sortOrder}
            />
          </button>
        }
      />
    )),
  ];

  return (
    <TableContainer>
      <Table
        columns={tableColumns}
        aria-label="직원 데이터 테이블"
        className="shadow-none"
        data-testid="employee-grid"
        dataState={{ isLoading: loading }}
        emptyState={<div />}
        errorState={<div />}
        withoutBorder
      >
        <TableHeader>{headerCells}</TableHeader>
        <TableBody>
          {rows.map((employee, index) => {
            const selected = selectedIds.has(employee.employeeId);

            return (
              <div
                aria-selected={selected}
                className={`border-t border-[var(--border)] transition ${
                  selected
                    ? "bg-blue-50 shadow-[inset_3px_0_0_var(--accent)]"
                    : "bg-white hover:bg-slate-50"
                } ${
                  activeRowIndex === index
                    ? "outline-2 outline-offset-[-2px] outline-[var(--ring)]"
                    : ""
                }`}
                data-selected={selected}
                key={employee.id}
                onClick={() => onToggleRow(employee.employeeId, index)}
                onFocus={() => onRowFocus(index)}
                onKeyDown={(event) => onRowKeyDown(index, employee.employeeId, event)}
                ref={(node) => rowRef(index, node)}
                role="row"
                style={{ display: "grid", gridTemplateColumns: rowGridTemplateColumns }}
                tabIndex={activeRowIndex === index ? 0 : -1}
              >
                <TableCell>
                  <input
                    aria-label={`${employee.name} 선택`}
                    checked={selected}
                    className="h-4 w-4 rounded border-[var(--border)]"
                    onChange={() => onToggleRow(employee.employeeId, index)}
                    onClick={(event) => event.stopPropagation()}
                    type="checkbox"
                  />
                </TableCell>
                <TableCell>
                  <button
                    className="rounded-[var(--radius-sm)] px-1 py-0.5 font-mono text-xs hover:bg-[var(--muted)]"
                    onClick={(event) => {
                      event.stopPropagation();
                      onCopyEmployeeId(employee.employeeId);
                    }}
                    type="button"
                  >
                    {employee.employeeId}
                  </button>
                </TableCell>
                <TableCell>{employee.name}</TableCell>
                <TableCell>{employee.orgNm ?? "-"}</TableCell>
                <TableCell>{employee.jikweeNm ?? "-"}</TableCell>
                <TableCell>
                  <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                    {employee.status}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="block truncate">{employee.email ?? "-"}</span>
                </TableCell>
              </div>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
