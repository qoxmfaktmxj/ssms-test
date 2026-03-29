import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EmployeesWorkspace } from "@/app/(authenticated)/employees/employees-workspace";
import type { ActionResult } from "@/types/action";
import type {
  BulkUpdateResult,
  EmployeeExportResult,
  EmployeesPageResult,
} from "@/types/employee";

const initialData: EmployeesPageResult = {
  employees: [
    {
      id: "1",
      enterCd: "ENT01",
      employeeId: "ENT01-00001",
      name: "직원 1",
      orgCd: "ORG-HR",
      orgNm: "HR",
      jikweeNm: "Manager",
      status: "ACTIVE",
      joinDate: new Date("2024-01-01"),
      leaveDate: null,
      phone: "010-0000-0001",
      email: "emp1@test.local",
      companyId: null,
      note: null,
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    },
    {
      id: "2",
      enterCd: "ENT01",
      employeeId: "ENT01-00002",
      name: "직원 2",
      orgCd: "ORG-ENG",
      orgNm: "Engineering",
      jikweeNm: "Senior",
      status: "ACTIVE",
      joinDate: new Date("2024-01-02"),
      leaveDate: null,
      phone: "010-0000-0002",
      email: "emp2@test.local",
      companyId: null,
      note: null,
      createdAt: new Date("2024-01-02"),
      updatedAt: new Date("2024-01-02"),
    },
  ],
  total: 2,
  page: 1,
  pageSize: 50,
  sortBy: "employeeId",
  sortOrder: "asc",
};

function jsonResponse<T>(data: ActionResult<T>, ok = true) {
  return Promise.resolve({
    ok,
    json: async () => data,
  } as Response);
}

describe("EmployeesWorkspace", () => {
  beforeEach(() => {
    vi.useRealTimers();
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() =>
      jsonResponse({
        success: true,
        data: initialData,
      }),
    ));
    vi.stubGlobal(
      "navigator",
      {
        clipboard: {
          writeText: vi.fn(),
        },
      } as unknown as Navigator,
    );
    Object.defineProperty(URL, "createObjectURL", {
      writable: true,
      value: vi.fn(() => "blob:test"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      writable: true,
      value: vi.fn(),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("supports row selection with keyboard space and ctrl+a", async () => {
    render(<EmployeesWorkspace initialData={initialData} />);

    const firstRow = await screen.findByRole("row", { name: /직원 1/i });
    await act(async () => {
      firstRow.focus();
      fireEvent.keyDown(firstRow, { key: " " });
    });

    await waitFor(() => {
      expect(screen.getAllByText("1명 선택됨").length).toBeGreaterThan(0);
    });

    await act(async () => {
      fireEvent.keyDown(firstRow, { key: "a", ctrlKey: true });
    });

    await waitFor(() => {
      expect(screen.getAllByText("2명 선택됨").length).toBeGreaterThan(0);
    });
  });

  it("extends selection with shift+arrow", async () => {
    render(<EmployeesWorkspace initialData={initialData} />);
    const firstRow = await screen.findByRole("row", { name: /직원 1/i });

    await act(async () => {
      firstRow.focus();
      fireEvent.keyDown(firstRow, { key: " " });
      fireEvent.keyDown(firstRow, { key: "ArrowDown", shiftKey: true });
    });

    await waitFor(() => {
      expect(screen.getAllByText("2명 선택됨").length).toBeGreaterThan(0);
    });
  });

  it("clears selection on escape", async () => {
    render(<EmployeesWorkspace initialData={initialData} />);
    const firstRow = await screen.findByRole("row", { name: /직원 1/i });

    await act(async () => {
      firstRow.focus();
      fireEvent.keyDown(firstRow, { key: " " });
      fireEvent.keyDown(firstRow, { key: "Escape" });
    });

    await waitFor(() => {
      expect(screen.getAllByText("0명 선택됨").length).toBeGreaterThan(0);
    });
  });

  it("loads all matching ids into selection summary", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockImplementationOnce(() =>
          jsonResponse({
            success: true,
            data: initialData,
          }),
        )
        .mockImplementationOnce(() =>
          jsonResponse({
            success: true,
            data: {
              ids: ["ENT01-00001", "ENT01-00002", "ENT01-00003"],
              count: 3,
            },
          }),
        ),
    );

    render(<EmployeesWorkspace initialData={initialData} />);

    fireEvent.click(await screen.findByRole("button", { name: "조건 전체 선택" }));

    await waitFor(() => {
      expect(screen.getAllByText("3명 선택됨").length).toBeGreaterThan(0);
    });
  });

  it("sends keyword and orgNm filters when reloading", async () => {
    const fetchMock = vi.fn().mockImplementation(() =>
      jsonResponse({
        success: true,
        data: initialData,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<EmployeesWorkspace initialData={initialData} />);

    fireEvent.change(screen.getByPlaceholderText("사번/이름/이메일"), {
      target: { value: "kim" },
    });
    fireEvent.change(screen.getByPlaceholderText("부서명"), {
      target: { value: "HR" },
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("keyword=kim"),
        { cache: "no-store" },
      );
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("orgNm=HR"),
      { cache: "no-store" },
    );
  });

  it("toggles sorting when clicking a sortable header", async () => {
    const fetchMock = vi.fn().mockImplementation(() =>
      jsonResponse({
        success: true,
        data: initialData,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<EmployeesWorkspace initialData={initialData} />);

    fireEvent.click(await screen.findByRole("button", { name: "이름" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("sortBy=name"),
        { cache: "no-store" },
      );
    });
  });

  it("runs sync bulk updates and shows a success state", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockImplementationOnce(() =>
          jsonResponse({
            success: true,
            data: initialData,
          }),
        )
        .mockImplementationOnce(() =>
          jsonResponse<BulkUpdateResult>({
            success: true,
            data: {
              mode: "sync",
              status: "COMPLETED",
              updatedCount: 1,
              failedCount: 0,
              failedIds: [],
            },
          }),
        ),
    );

    render(<EmployeesWorkspace initialData={initialData} />);

    fireEvent.click(await screen.findByLabelText("직원 1 선택"));
    fireEvent.click(screen.getByRole("button", { name: "상태 변경 실행" }));
    fireEvent.click(screen.getByRole("button", { name: "확인" }));

    await screen.findByText("1명 상태 변경 완료");
  });

  it("runs sync bulk delete and removes the selected row", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockImplementationOnce(() =>
          jsonResponse({
            success: true,
            data: initialData,
          }),
        )
        .mockImplementationOnce(() =>
          jsonResponse<BulkUpdateResult>({
            success: true,
            data: {
              mode: "sync",
              status: "COMPLETED",
              deletedCount: 1,
            },
          }),
        ),
    );

    render(<EmployeesWorkspace initialData={initialData} />);

    fireEvent.click(await screen.findByLabelText("직원 1 선택"));
    fireEvent.click(screen.getByRole("button", { name: "삭제" }));
    fireEvent.click(screen.getByRole("button", { name: "삭제 실행" }));
    fireEvent.click(screen.getByRole("button", { name: "확인" }));

    await screen.findByText("1명 삭제 완료");
    expect(screen.queryByText("직원 1")).not.toBeInTheDocument();
  });

  it("runs sync export and downloads a file", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockImplementationOnce(() =>
          jsonResponse({
            success: true,
            data: initialData,
          }),
        )
        .mockImplementationOnce(() =>
          jsonResponse<EmployeeExportResult>({
            success: true,
            data: {
              filename: "employees.csv",
              contentType: "text/csv",
              contentBase64: btoa("header\nvalue"),
              rowCount: 1,
            },
          }),
        ),
    );

    render(<EmployeesWorkspace initialData={initialData} />);

    fireEvent.click(await screen.findByLabelText("직원 1 선택"));
    fireEvent.click(
      screen.getByText("엑셀 내보내기", {
        selector: "button.h-10",
      }),
    );
    fireEvent.click(
      screen.getByText("엑셀 내보내기", {
        selector: "button.flex",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "확인" }));

    await screen.findByText("1명 내보내기 완료");
    expect(URL.createObjectURL).toHaveBeenCalled();
  });

  it("starts async bulk updates and surfaces the job id", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockImplementationOnce(() =>
          jsonResponse({
            success: true,
            data: initialData,
          }),
        )
        .mockImplementationOnce(() =>
          jsonResponse<BulkUpdateResult>({
            success: true,
            data: {
              mode: "async",
              status: "QUEUED",
              jobId: "job-1",
            },
          }),
        ),
    );

    render(<EmployeesWorkspace initialData={initialData} />);

    fireEvent.click(await screen.findByLabelText("직원 1 선택"));
    fireEvent.click(screen.getByRole("button", { name: "Async" }));
    fireEvent.click(screen.getByRole("button", { name: "상태 변경 실행" }));
    fireEvent.click(screen.getByRole("button", { name: "확인" }));

    await waitFor(() => {
      expect(screen.getByText(/Job ID: job-1/)).toBeInTheDocument();
    });
  });
});
