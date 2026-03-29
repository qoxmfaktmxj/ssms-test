"use client";

import { AlertTriangle, CheckCircle2, Clock3, LoaderCircle, RefreshCcw } from "lucide-react";

import type {
  EmployeeActionType,
  EmployeeExportFormat,
  EmployeeRecord,
} from "@/types/employee";

export type RailExecutionState =
  | { kind: "idle" }
  | { kind: "running"; mode: "sync" | "async"; message: string }
  | {
      kind: "success";
      mode: "sync" | "async";
      message: string;
      completedAt?: string | null;
    }
  | {
      kind: "partial";
      mode: "sync" | "async";
      message: string;
      failedIds: string[];
      completedAt?: string | null;
    }
  | { kind: "error"; mode: "sync" | "async"; message: string }
  | {
      kind: "queued";
      jobId: string;
      startedAt: number;
      progress: number;
      processedCount: number;
      totalCount: number;
      failedCount: number;
      delayed: boolean;
    };

type ActionRailProps = {
  selectionCount: number;
  mode: "sync" | "async";
  actionType: EmployeeActionType;
  newStatus: EmployeeRecord["status"];
  exportFormat: EmployeeExportFormat;
  confirmVisible: boolean;
  selectionBusy: boolean;
  executionState: RailExecutionState;
  onModeChange: (mode: "sync" | "async") => void;
  onActionTypeChange: (action: EmployeeActionType) => void;
  onNewStatusChange: (status: EmployeeRecord["status"]) => void;
  onExportFormatChange: (format: EmployeeExportFormat) => void;
  onSelectAllMatching: () => void;
  onClearSelection: () => void;
  onExecute: () => void;
  onCancelConfirm: () => void;
};

function confirmCopyForAction(
  actionType: EmployeeActionType,
  selectionCount: number,
  newStatus: EmployeeRecord["status"],
) {
  if (actionType === "delete") {
    return `${selectionCount.toLocaleString("ko-KR")}명을 삭제합니다. 계속하시겠습니까?`;
  }

  if (actionType === "export") {
    return `${selectionCount.toLocaleString("ko-KR")}명을 내보냅니다. 계속하시겠습니까?`;
  }

  return `${selectionCount.toLocaleString("ko-KR")}명의 상태를 ${newStatus}(으)로 변경합니다. 계속하시겠습니까?`;
}

function executeLabel(actionType: EmployeeActionType) {
  if (actionType === "delete") {
    return "삭제 실행";
  }
  if (actionType === "export") {
    return "엑셀 내보내기";
  }
  return "상태 변경 실행";
}

function StatusPanel({ state }: { state: RailExecutionState }) {
  if (state.kind === "idle") {
    return (
      <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--background)] p-4 text-sm text-[var(--muted-foreground)]">
        실행 결과가 여기에 표시됩니다. 실패가 있으면 ID 목록과 재시도 단서를 같이 보여줍니다.
      </div>
    );
  }

  if (state.kind === "running") {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-4 text-sm text-[var(--foreground)]">
        <div className="flex items-center gap-2">
          <LoaderCircle className="size-4 animate-spin text-[var(--accent)]" />
          <span>{state.message}</span>
        </div>
      </div>
    );
  }

  if (state.kind === "queued") {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium text-[var(--foreground)]">비동기 작업 진행 중</p>
            <p className="text-[var(--muted-foreground)]">Job ID: {state.jobId}</p>
          </div>
          <Clock3 className="size-4 text-[var(--warning)]" />
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--muted)]">
          <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${state.progress}%` }} />
        </div>
        <p className="mt-2 text-[var(--muted-foreground)]">
          {state.processedCount.toLocaleString("ko-KR")} / {state.totalCount.toLocaleString("ko-KR")} 처리
          {state.failedCount > 0 ? ` · 실패 ${state.failedCount.toLocaleString("ko-KR")}건` : ""}
        </p>
        {state.delayed ? (
          <p className="mt-2 text-[var(--warning)]">
            작업이 지연되고 있습니다. 서버 상태를 확인해 주세요.
          </p>
        ) : null}
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--destructive)] bg-[color:color-mix(in_srgb,var(--destructive)_8%,white)] p-4 text-sm text-[var(--destructive)]">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 size-4" />
          <span>{state.message}</span>
        </div>
      </div>
    );
  }

  const successTone = state.kind === "success";

  return (
    <div
      className={`rounded-[var(--radius-md)] border p-4 text-sm ${
        successTone
          ? "border-[var(--success)] bg-[color:color-mix(in_srgb,var(--success)_10%,white)] text-[var(--success)]"
          : "border-[var(--warning)] bg-[color:color-mix(in_srgb,var(--warning)_12%,white)] text-[var(--warning)]"
      }`}
    >
      <div className="flex items-start gap-2">
        <CheckCircle2 className="mt-0.5 size-4" />
        <div className="space-y-2">
          <p>{state.message}</p>
          {"completedAt" in state && state.completedAt ? (
            <p className="text-xs opacity-80">
              완료 시각: {new Date(state.completedAt).toLocaleString("ko-KR")}
            </p>
          ) : null}
          {state.kind === "partial" ? (
            <div className="rounded-[var(--radius-sm)] bg-white/70 p-3 text-xs text-[var(--foreground)]">
              <p className="font-medium">실패 ID</p>
              <p className="mt-1 break-all">{state.failedIds.join(", ")}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ActionRail({
  selectionCount,
  mode,
  actionType,
  newStatus,
  exportFormat,
  confirmVisible,
  selectionBusy,
  executionState,
  onModeChange,
  onActionTypeChange,
  onNewStatusChange,
  onExportFormatChange,
  onSelectAllMatching,
  onClearSelection,
  onExecute,
  onCancelConfirm,
}: ActionRailProps) {
  return (
    <aside aria-label="작업 패널" className="border border-[var(--border)] bg-[var(--card)] xl:sticky xl:top-[72px] xl:h-fit">
      <div aria-live="polite" className="sr-only">
        {selectionCount.toLocaleString("ko-KR")}명 선택됨
      </div>

      <div className="space-y-6 p-4">
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">선택 요약</h2>
            <span aria-live="polite" className="text-xs text-[var(--muted-foreground)]">
              {selectionCount.toLocaleString("ko-KR")}명 선택됨
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="text-sm text-[var(--accent)]" onClick={onSelectAllMatching} type="button">
              {selectionBusy ? "전체 ID를 가져오는 중..." : "조건 전체 선택"}
            </button>
            <button className="text-sm text-[var(--muted-foreground)]" onClick={onClearSelection} type="button">
              선택 해제
            </button>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">실행 모드</h2>
          <div className="grid grid-cols-2 gap-2">
            {(["sync", "async"] as const).map((value) => (
              <button
                className={`h-10 rounded-[var(--radius-sm)] border px-3 text-sm font-medium ${
                  mode === value
                    ? "border-[var(--accent)] bg-[color:color-mix(in_srgb,var(--accent)_12%,white)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]"
                }`}
                key={value}
                onClick={() => onModeChange(value)}
                type="button"
              >
                {value === "sync" ? "Sync" : "Async"}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">작업 유형</h2>
          <div className="grid gap-2">
            {([
              ["updateStatus", "상태 변경"],
              ["delete", "삭제"],
              ["export", "엑셀 내보내기"],
            ] as const).map(([value, label]) => (
              <button
                className={`h-10 rounded-[var(--radius-sm)] border px-3 text-left text-sm font-medium ${
                  actionType === value
                    ? "border-[var(--accent)] bg-[color:color-mix(in_srgb,var(--accent)_12%,white)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]"
                }`}
                key={value}
                onClick={() => onActionTypeChange(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {actionType === "updateStatus" ? (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">액션 설정</h2>
            <label className="block space-y-2 text-sm">
              <span className="text-[var(--muted-foreground)]">변경할 상태</span>
              <select
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-white px-3"
                onChange={(event) =>
                  onNewStatusChange(event.target.value as EmployeeRecord["status"])
                }
                value={newStatus}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="LEAVE">LEAVE</option>
              </select>
            </label>
          </section>
        ) : null}

        {actionType === "export" ? (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">내보내기 형식</h2>
            <select
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-white px-3 text-sm"
              onChange={(event) =>
                onExportFormatChange(event.target.value as EmployeeExportFormat)
              }
              value={exportFormat}
            >
              <option value="xlsx">XLSX</option>
              <option value="csv">CSV</option>
            </select>
          </section>
        ) : null}

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">프리플라이트</h2>
          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-3 text-sm text-[var(--muted-foreground)]">
            <p>대상: {selectionCount.toLocaleString("ko-KR")}명</p>
            <p>모드: {mode === "sync" ? "동기 실행" : "비동기 실행"}</p>
            <p>작업: {executeLabel(actionType)}</p>
            {actionType === "updateStatus" ? <p>변경 상태: {newStatus}</p> : null}
            {actionType === "export" ? <p>형식: {exportFormat.toUpperCase()}</p> : null}
            {selectionCount > 1000 && mode === "sync" ? (
              <p className="mt-2 text-[var(--warning)]">1,000건 초과 작업은 비동기 실행을 권장합니다.</p>
            ) : null}
          </div>
        </section>

        <section className="space-y-3">
          <button
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-sm font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={selectionCount === 0 || executionState.kind === "running" || executionState.kind === "queued"}
            onClick={onExecute}
            type="button"
          >
            {executionState.kind === "running" ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : executionState.kind === "queued" ? (
              <RefreshCcw className="size-4" />
            ) : null}
            {confirmVisible ? "확인 후 실행" : executeLabel(actionType)}
          </button>

          {confirmVisible ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-3 text-sm text-[var(--foreground)]">
              <p>{confirmCopyForAction(actionType, selectionCount, newStatus)}</p>
              <div className="mt-3 flex gap-2">
                <button
                  className="h-9 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 text-white"
                  onClick={onExecute}
                  type="button"
                >
                  확인
                </button>
                <button
                  className="h-9 rounded-[var(--radius-sm)] border border-[var(--border)] px-3"
                  onClick={onCancelConfirm}
                  type="button"
                >
                  취소
                </button>
              </div>
            </div>
          ) : null}
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">실행 상태</h2>
          <StatusPanel state={executionState} />
        </section>
      </div>
    </aside>
  );
}
