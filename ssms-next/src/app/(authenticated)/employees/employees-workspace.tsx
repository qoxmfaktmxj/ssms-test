"use client";

import { type KeyboardEvent, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { AlertTriangle, Users } from "lucide-react";

import { EmployeeGrid } from "@/components/employees/employee-grid";
import { ActionRail, type RailExecutionState } from "@/components/layout/action-rail";
import {
  getJobPollDelay,
  getNextActiveRowIndex,
  isQueuedJobDelayed,
  selectRangeBetweenIds,
  togglePageSelection,
  toggleRowSelection,
} from "@/lib/employee-grid";
import type { ActionResult } from "@/types/action";
import type {
  BulkUpdateResult,
  EmployeeActionType,
  EmployeeExportFormat,
  EmployeeExportResult,
  EmployeesPageResult,
  EmployeeRecord,
  EmployeeSortField,
} from "@/types/employee";

type EmployeesWorkspaceProps = {
  initialData: EmployeesPageResult;
};

type JobStateResponse = {
  id: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "PARTIAL";
  totalCount: number;
  processedCount: number;
  failedCount: number;
  failedIds: string[];
  completedAt: string | null;
  error: string | null;
  result?: EmployeeExportResult | Record<string, unknown> | null;
};

function buildQuery({
  page,
  pageSize,
  keyword,
  orgNm,
  status,
  sortBy,
  sortOrder,
}: {
  page: number;
  pageSize: number;
  keyword: string;
  orgNm: string;
  status: string;
  sortBy: EmployeeSortField;
  sortOrder: "asc" | "desc";
}) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sortBy,
    sortOrder,
  });

  if (keyword.trim()) {
    params.set("keyword", keyword.trim());
  }

  if (orgNm.trim()) {
    params.set("orgNm", orgNm.trim());
  }

  if (status) {
    params.set("status", status);
  }

  return params;
}

function replaceStatuses(
  rows: EmployeeRecord[],
  ids: Set<string>,
  nextStatus: EmployeeRecord["status"],
) {
  return rows.map((row) =>
    ids.has(row.employeeId) ? { ...row, status: nextStatus } : row,
  );
}

function removeEmployees(rows: EmployeeRecord[], ids: Set<string>) {
  return rows.filter((row) => !ids.has(row.employeeId));
}

function toErrorMessage(payload: ActionResult<unknown> | null, fallback: string) {
  if (!payload || payload.success) {
    return fallback;
  }

  return payload.error.message || fallback;
}

function downloadBase64File(
  filename: string,
  contentType: string,
  contentBase64: string,
) {
  const bytes = Uint8Array.from(atob(contentBase64), (character) =>
    character.charCodeAt(0),
  );
  const blob = new Blob([bytes], { type: contentType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function EmployeesWorkspace({ initialData }: EmployeesWorkspaceProps) {
  const [data, setData] = useState(initialData);
  const [keyword, setKeyword] = useState(initialData.keyword ?? "");
  const [orgNm, setOrgNm] = useState(initialData.orgNm ?? "");
  const [statusFilter, setStatusFilter] = useState(initialData.status ?? "");
  const [sortBy, setSortBy] = useState<EmployeeSortField>(
    initialData.sortBy ?? "employeeId",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(
    initialData.sortOrder ?? "asc",
  );
  const deferredKeyword = useDeferredValue(keyword);
  const deferredOrgNm = useDeferredValue(orgNm);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectionBusy, setSelectionBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectionAnnouncement, setSelectionAnnouncement] = useState(
    "0명 선택됨",
  );
  const [mode, setMode] = useState<"sync" | "async">("sync");
  const [actionType, setActionType] = useState<EmployeeActionType>("updateStatus");
  const [newStatus, setNewStatus] = useState<EmployeeRecord["status"]>("ACTIVE");
  const [exportFormat, setExportFormat] = useState<EmployeeExportFormat>("xlsx");
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [executionState, setExecutionState] = useState<RailExecutionState>({
    kind: "idle",
  });
  const [activeRowIndex, setActiveRowIndex] = useState(0);
  const [anchorRowId, setAnchorRowId] = useState<string | null>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);

  const currentPageIds = data.employees.map((employee) => employee.employeeId);
  const allCurrentPageSelected =
    currentPageIds.length > 0 &&
    currentPageIds.every((employeeId) => selectedIds.has(employeeId));

  const loadEmployees = useCallback(
    async (page = 1) => {
      setLoading(true);
      setLoadError(null);

      try {
        const response = await fetch(
          `/api/employees?${buildQuery({
            page,
            pageSize: data.pageSize,
            keyword: deferredKeyword,
            orgNm: deferredOrgNm,
            status: statusFilter,
            sortBy,
            sortOrder,
          })}`,
          { cache: "no-store" },
        );
        const payload = (await response.json()) as ActionResult<EmployeesPageResult>;

        if (!response.ok || !payload.success) {
          throw new Error(toErrorMessage(payload, "직원 데이터를 불러올 수 없습니다."));
        }

        setData(payload.data);
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? error.message
            : "직원 데이터를 불러올 수 없습니다.",
        );
      } finally {
        setLoading(false);
      }
    },
    [data.pageSize, deferredKeyword, deferredOrgNm, sortBy, sortOrder, statusFilter],
  );

  useEffect(() => {
    void loadEmployees(1);
  }, [deferredKeyword, deferredOrgNm, statusFilter, sortBy, sortOrder, loadEmployees]);

  useEffect(() => {
    setSelectionAnnouncement(`${selectedIds.size.toLocaleString("ko-KR")}명 선택됨`);
  }, [selectedIds]);

  useEffect(() => {
    if (data.employees.length === 0) {
      setActiveRowIndex(0);
      setAnchorRowId(null);
      return;
    }

    setActiveRowIndex((current) =>
      Math.min(current, Math.max(0, data.employees.length - 1)),
    );
  }, [data.employees.length]);

  useEffect(() => {
    if (executionState.kind !== "queued") {
      return;
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const poll = async () => {
      if (cancelled) {
        return;
      }

      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        timer = setTimeout(poll, 1000);
        return;
      }

      try {
        const response = await fetch(`/api/jobs/${executionState.jobId}`, {
          cache: "no-store",
        });
        const payload = (await response.json()) as ActionResult<JobStateResponse>;

        if (!response.ok || !payload.success) {
          throw new Error(
            toErrorMessage(payload, "작업 상태를 확인할 수 없습니다."),
          );
        }

        const progress =
          payload.data.totalCount > 0
            ? Math.round(
                (payload.data.processedCount / payload.data.totalCount) * 100,
              )
            : 0;
        const delayed =
          payload.data.status === "QUEUED" &&
          isQueuedJobDelayed(executionState.startedAt);

        if (
          payload.data.status === "QUEUED" ||
          payload.data.status === "RUNNING"
        ) {
          setExecutionState({
            kind: "queued",
            jobId: payload.data.id,
            startedAt: executionState.startedAt,
            progress,
            processedCount: payload.data.processedCount,
            totalCount: payload.data.totalCount,
            failedCount: payload.data.failedCount,
            delayed,
          });

          const elapsed = Date.now() - executionState.startedAt;
          const jitter = Math.floor(Math.random() * 500);
          timer = setTimeout(poll, getJobPollDelay(elapsed) + jitter);
          return;
        }

        if (payload.data.status === "FAILED") {
          setExecutionState({
            kind: "error",
            mode: "async",
            message:
              payload.data.error || "비동기 작업이 실패했습니다.",
          });
          return;
        }

        if (
          payload.data.result &&
          typeof payload.data.result === "object" &&
          "contentBase64" in payload.data.result &&
          "filename" in payload.data.result &&
          "contentType" in payload.data.result
        ) {
          const exportResult = payload.data.result as EmployeeExportResult;
          downloadBase64File(
            exportResult.filename,
            exportResult.contentType,
            exportResult.contentBase64,
          );
        }

        if (payload.data.status === "PARTIAL") {
          setExecutionState({
            kind: "partial",
            mode: "async",
            message: `${payload.data.totalCount - payload.data.failedCount}명 성공, ${payload.data.failedCount}명 실패`,
            failedIds: payload.data.failedIds,
            completedAt: payload.data.completedAt,
          });
          setSelectedIds(new Set(payload.data.failedIds));
          setAnchorRowId(payload.data.failedIds[0] ?? null);
        } else {
          setExecutionState({
            kind: "success",
            mode: "async",
            message:
              actionType === "export"
                ? `${payload.data.totalCount.toLocaleString("ko-KR")}명 내보내기 완료`
                : `${payload.data.totalCount.toLocaleString("ko-KR")}명 처리 완료`,
            completedAt: payload.data.completedAt,
          });
          setSelectedIds(new Set());
          setAnchorRowId(null);
        }

        void loadEmployees(data.page);
      } catch (error) {
        setExecutionState({
          kind: "error",
          mode: "async",
          message:
            error instanceof Error
              ? error.message
              : "작업 상태를 확인할 수 없습니다.",
        });
      }
    };

    timer = setTimeout(poll, 1000);

    return () => {
      cancelled = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [actionType, data.page, executionState, loadEmployees]);

  async function selectAllMatching() {
    setSelectionBusy(true);
    setExecutionState({ kind: "idle" });
    setConfirmVisible(false);

    try {
      const params = new URLSearchParams();
      if (deferredKeyword.trim()) {
        params.set("keyword", deferredKeyword.trim());
      }
      if (deferredOrgNm.trim()) {
        params.set("orgNm", deferredOrgNm.trim());
      }
      if (statusFilter) {
        params.set("status", statusFilter);
      }

      const response = await fetch(
        `/api/employees/select-all?${params.toString()}`,
        { cache: "no-store" },
      );
      const payload = (await response.json()) as ActionResult<{
        ids: string[];
        count: number;
      }>;

      if (!response.ok || !payload.success) {
        throw new Error(toErrorMessage(payload, "전체 선택에 실패했습니다."));
      }

      setSelectedIds(new Set(payload.data.ids));
      setAnchorRowId(payload.data.ids[0] ?? null);
      setExecutionState({
        kind: "success",
        mode,
        message: `${payload.data.count.toLocaleString("ko-KR")}명 선택됨`,
      });
    } catch (error) {
      setExecutionState({
        kind: "error",
        mode,
        message:
          error instanceof Error
            ? error.message
            : "전체 선택에 실패했습니다.",
      });
    } finally {
      setSelectionBusy(false);
    }
  }

  async function handleSyncExport() {
    const response = await fetch("/api/employees/export", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        employeeIds: Array.from(selectedIds),
        format: exportFormat,
        mode,
      }),
    });
    const payload = (await response.json()) as ActionResult<
      EmployeeExportResult & { status?: "COMPLETED"; mode?: "sync" }
    >;

    if (!response.ok || !payload.success) {
      throw new Error(toErrorMessage(payload, "내보내기에 실패했습니다."));
    }

    downloadBase64File(
      payload.data.filename,
      payload.data.contentType,
      payload.data.contentBase64,
    );
    setExecutionState({
      kind: "success",
      mode: "sync",
      message: `${payload.data.rowCount.toLocaleString("ko-KR")}명 내보내기 완료`,
    });
  }

  async function executeAction() {
    if (selectedIds.size === 0) {
      return;
    }

    if (!confirmVisible) {
      setConfirmVisible(true);
      return;
    }

    setConfirmVisible(false);
    setExecutionState({
      kind: "running",
      mode,
      message:
        mode === "sync"
          ? "동기 작업을 실행하는 중입니다..."
          : "비동기 작업을 시작하는 중입니다...",
    });

    try {
      if (actionType === "export" && mode === "sync") {
        await handleSyncExport();
        return;
      }

      const endpoint =
        actionType === "updateStatus"
          ? "/api/employees/bulk-update"
          : actionType === "delete"
            ? "/api/employees/bulk-delete"
            : "/api/employees/export";

      const payloadBody =
        actionType === "updateStatus"
          ? {
              employeeIds: Array.from(selectedIds),
              newStatus,
              mode,
            }
          : actionType === "delete"
            ? {
                employeeIds: Array.from(selectedIds),
                mode,
              }
            : {
                employeeIds: Array.from(selectedIds),
                format: exportFormat,
                mode,
              };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payloadBody),
      });

      const payload = (await response.json()) as ActionResult<
        BulkUpdateResult &
          Partial<EmployeeExportResult> & {
            mode?: "sync" | "async";
          }
      >;

      if (!response.ok || !payload.success) {
        throw new Error(toErrorMessage(payload, "작업 실행에 실패했습니다."));
      }

      if (mode === "async" && payload.data.jobId) {
        setExecutionState({
          kind: "queued",
          jobId: payload.data.jobId,
          startedAt: Date.now(),
          progress: 0,
          processedCount: 0,
          totalCount: selectedIds.size,
          failedCount: 0,
          delayed: false,
        });
        return;
      }

      if (actionType === "updateStatus") {
        const updateResult = payload.data as BulkUpdateResult;

        if (updateResult.status === "PARTIAL") {
          const failedIds = updateResult.failedIds ?? [];
          const successfulIds = new Set(
            Array.from(selectedIds).filter((employeeId) => !failedIds.includes(employeeId)),
          );

          setExecutionState({
            kind: "partial",
            mode: "sync",
            message: `${updateResult.updatedCount ?? 0}명 성공, ${updateResult.failedCount ?? 0}명 실패`,
            failedIds,
          });
          setSelectedIds(new Set(failedIds));
          setAnchorRowId(failedIds[0] ?? null);
          setData((current) => ({
            ...current,
            employees: replaceStatuses(current.employees, successfulIds, newStatus),
          }));
          return;
        }

        if (updateResult.status === "FAILED") {
          throw new Error("상태 변경이 실패했습니다.");
        }

        setExecutionState({
          kind: "success",
          mode: "sync",
          message: `${(updateResult.updatedCount ?? 0).toLocaleString("ko-KR")}명 상태 변경 완료`,
        });
        setSelectedIds(new Set());
        setAnchorRowId(null);
        setData((current) => ({
          ...current,
          employees: replaceStatuses(current.employees, selectedIds, newStatus),
        }));
        return;
      }

      if (actionType === "delete") {
        setExecutionState({
          kind: "success",
          mode: "sync",
          message: `${(payload.data.deletedCount ?? 0).toLocaleString("ko-KR")}명 삭제 완료`,
        });
        setSelectedIds(new Set());
        setAnchorRowId(null);
        setData((current) => ({
          ...current,
          employees: removeEmployees(current.employees, selectedIds),
          total: Math.max(0, current.total - selectedIds.size),
        }));
        return;
      }

      if (
        payload.data.filename &&
        payload.data.contentBase64 &&
        payload.data.contentType
      ) {
        downloadBase64File(
          payload.data.filename,
          payload.data.contentType,
          payload.data.contentBase64,
        );
      }
      setExecutionState({
        kind: "success",
        mode: "sync",
        message: `${selectedIds.size.toLocaleString("ko-KR")}명 내보내기 완료`,
      });
    } catch (error) {
      setExecutionState({
        kind: "error",
        mode,
        message:
          error instanceof Error
            ? error.message
            : "작업 실행에 실패했습니다.",
      });
    }
  }

  function focusRow(index: number) {
    const boundedIndex = Math.max(
      0,
      Math.min(index, data.employees.length - 1),
    );
    setActiveRowIndex(boundedIndex);
    rowRefs.current[boundedIndex]?.focus();
  }

  function handleRowKeyDown(
    index: number,
    employeeId: string,
    event: KeyboardEvent<HTMLDivElement>,
  ) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      setSelectedIds((current) => togglePageSelection(current, currentPageIds));
      setAnchorRowId(data.employees[0]?.employeeId ?? null);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusRow(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusRow(data.employees.length - 1);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const nextIndex = getNextActiveRowIndex(
        index,
        event.key === "ArrowDown" ? 1 : -1,
        data.employees.length,
      );
      const nextEmployeeId = data.employees[nextIndex]?.employeeId;

      if (event.shiftKey && nextEmployeeId) {
        setSelectedIds((current) =>
          selectRangeBetweenIds(
            current,
            currentPageIds,
            anchorRowId ?? employeeId,
            nextEmployeeId,
          ),
        );
      }

      setAnchorRowId((current) => current ?? employeeId);
      focusRow(nextIndex);
      return;
    }

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setSelectedIds((current) => toggleRowSelection(current, employeeId));
      setAnchorRowId(employeeId);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setSelectedIds(new Set());
      setAnchorRowId(null);
      setConfirmVisible(false);
      setExecutionState({ kind: "idle" });
    }
  }

  function handleSortChange(field: EmployeeSortField) {
    if (field === sortBy) {
      setSortOrder((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortBy(field);
    setSortOrder("asc");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[var(--radius-md)] border border-[var(--warning)] bg-[color:color-mix(in_srgb,var(--warning)_10%,white)] px-4 py-3 text-sm text-[var(--foreground)] md:hidden">
        이 화면은 데스크톱 사용을 기준으로 설계되었습니다. 태블릿 이하에서는 액션 패널이 아래로 이동합니다.
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <header className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
              Phase 1
            </p>
            <h1 className="text-2xl font-bold">직원 목록</h1>
            <p className="max-w-3xl text-sm text-[var(--muted-foreground)]">
              레거시 `User.vue`의 검색/페이지네이션/다중선택 패턴을 가져오되, 선택된 ID를 서버에 직접 전달하는 새 bulk rail 구조로 재구성하고 있습니다.
            </p>
          </header>

          <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]">
            <div className="flex flex-col gap-4 border-b border-[var(--border)] px-4 py-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Users className="h-4 w-4 text-[var(--accent)]" />
                  <span>{data.total.toLocaleString("ko-KR")}명</span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">
                  선택은 페이지 이동 후에도 유지됩니다.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_160px_96px_96px]">
                <input
                  className="h-10 rounded-[var(--radius-sm)] border border-[var(--border)] bg-white px-3 text-sm"
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="사번/이름/이메일"
                  value={keyword}
                />
                <input
                  className="h-10 rounded-[var(--radius-sm)] border border-[var(--border)] bg-white px-3 text-sm"
                  onChange={(event) => setOrgNm(event.target.value)}
                  placeholder="부서명"
                  value={orgNm}
                />
                <select
                  className="h-10 rounded-[var(--radius-sm)] border border-[var(--border)] bg-white px-3 text-sm"
                  onChange={(event) => setStatusFilter(event.target.value)}
                  value={statusFilter}
                >
                  <option value="">전체 상태</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="LEAVE">LEAVE</option>
                </select>
                <button
                  className="h-10 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 text-sm hover:bg-[var(--muted)]"
                  disabled={loading || data.page === 1}
                  onClick={() => void loadEmployees(Math.max(1, data.page - 1))}
                  type="button"
                >
                  이전
                </button>
                <button
                  className="h-10 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 text-sm hover:bg-[var(--muted)]"
                  disabled={loading || data.page * data.pageSize >= data.total}
                  onClick={() => void loadEmployees(data.page + 1)}
                  type="button"
                >
                  다음
                </button>
              </div>
            </div>

            <div aria-live="polite" className="sr-only">
              {selectionAnnouncement}
            </div>

            {loadError ? (
              <div className="flex min-h-72 flex-col items-center justify-center gap-3 px-8 text-center">
                <AlertTriangle className="h-12 w-12 text-[var(--destructive)]" />
                <div>
                  <p className="font-medium">데이터를 불러올 수 없습니다</p>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    {loadError}
                  </p>
                </div>
                <button
                  className="inline-flex h-10 items-center rounded-[var(--radius-sm)] border border-[var(--border)] px-4 text-sm hover:bg-[var(--muted)]"
                  onClick={() => void loadEmployees(data.page)}
                  type="button"
                >
                  재시도
                </button>
              </div>
            ) : loading ? (
              <div aria-busy="true" className="space-y-2 px-4 py-4">
                {Array.from({ length: 10 }).map((_, index) => (
                  <div
                    className="h-9 animate-pulse rounded-[var(--radius-sm)] bg-[var(--muted)]"
                    key={index}
                  />
                ))}
              </div>
            ) : data.employees.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center gap-3 px-8 text-center">
                <Users className="h-12 w-12 text-[var(--muted-foreground)]" />
                <div>
                  <p className="font-medium">직원 데이터가 없습니다</p>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    현재 필터 조건과 일치하는 결과가 없습니다. 검색어나 상태 필터를 조정해 주세요.
                  </p>
                </div>
                <button
                  className="inline-flex h-10 items-center rounded-[var(--radius-sm)] border border-[var(--border)] px-4 text-sm hover:bg-[var(--muted)]"
                  onClick={() => {
                    setKeyword("");
                    setOrgNm("");
                    setStatusFilter("");
                  }}
                  type="button"
                >
                  필터 초기화
                </button>
              </div>
            ) : (
              <EmployeeGrid
                activeRowIndex={activeRowIndex}
                allCurrentPageSelected={allCurrentPageSelected}
                loading={loading}
                onCopyEmployeeId={(employeeId) =>
                  void navigator.clipboard?.writeText(employeeId)
                }
                onRowFocus={setActiveRowIndex}
                onRowKeyDown={handleRowKeyDown}
                onSortChange={handleSortChange}
                onTogglePage={() => {
                  setSelectedIds((current) =>
                    togglePageSelection(current, currentPageIds),
                  );
                  setAnchorRowId(data.employees[0]?.employeeId ?? null);
                }}
                onToggleRow={(employeeId, index) => {
                  setSelectedIds((current) =>
                    toggleRowSelection(current, employeeId),
                  );
                  setAnchorRowId(employeeId);
                  setActiveRowIndex(index);
                }}
                rowRef={(index, node) => {
                  rowRefs.current[index] = node;
                }}
                rows={data.employees}
                selectedIds={selectedIds}
                sortBy={sortBy}
                sortOrder={sortOrder}
                totalCount={data.total}
              />
            )}
          </section>
        </div>

        <ActionRail
          actionType={actionType}
          confirmVisible={confirmVisible}
          executionState={executionState}
          exportFormat={exportFormat}
          mode={mode}
          newStatus={newStatus}
          onActionTypeChange={(nextAction) => {
            setActionType(nextAction);
            setConfirmVisible(false);
          }}
          onCancelConfirm={() => setConfirmVisible(false)}
          onClearSelection={() => {
            setSelectedIds(new Set());
            setAnchorRowId(null);
            setConfirmVisible(false);
            setExecutionState({ kind: "idle" });
          }}
          onExecute={() => void executeAction()}
          onExportFormatChange={setExportFormat}
          onModeChange={(nextMode) => {
            setMode(nextMode);
            setConfirmVisible(false);
          }}
          onNewStatusChange={setNewStatus}
          onSelectAllMatching={() => void selectAllMatching()}
          selectionBusy={selectionBusy}
          selectionCount={selectedIds.size}
        />
      </div>
    </div>
  );
}
