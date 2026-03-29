import { describe, expect, it } from "vitest";

import {
  getJobPollDelay,
  getNextActiveRowIndex,
  isQueuedJobDelayed,
  selectRangeBetweenIds,
  togglePageSelection,
  toggleRowSelection,
} from "@/lib/employee-grid";

describe("employee grid fallback contract", () => {
  it("toggles a single selected row id", () => {
    expect(toggleRowSelection(new Set(["A"]), "B")).toEqual(new Set(["A", "B"]));
    expect(toggleRowSelection(new Set(["A"]), "A")).toEqual(new Set());
  });

  it("toggles the current page selection as a full batch", () => {
    expect(togglePageSelection(new Set(["A"]), ["A", "B", "C"])).toEqual(new Set(["A", "B", "C"]));
    expect(togglePageSelection(new Set(["A", "B", "C"]), ["A", "B", "C"])).toEqual(new Set());
  });

  it("selects a continuous range between anchor and target ids", () => {
    expect(
      selectRangeBetweenIds(new Set(["EMP-001"]), ["EMP-001", "EMP-002", "EMP-003", "EMP-004"], "EMP-001", "EMP-003"),
    ).toEqual(new Set(["EMP-001", "EMP-002", "EMP-003"]));
  });

  it("moves the active row index within bounds", () => {
    expect(getNextActiveRowIndex(0, -1, 5)).toBe(0);
    expect(getNextActiveRowIndex(2, 1, 5)).toBe(3);
    expect(getNextActiveRowIndex(4, 1, 5)).toBe(4);
  });

  it("uses the approved polling backoff thresholds", () => {
    expect(getJobPollDelay(2_000)).toBe(1_000);
    expect(getJobPollDelay(15_000)).toBe(3_000);
    expect(getJobPollDelay(45_000)).toBe(10_000);
  });

  it("flags queued jobs delayed after five minutes", () => {
    const startedAt = 1_000;
    expect(isQueuedJobDelayed(startedAt, startedAt + 299_999)).toBe(false);
    expect(isQueuedJobDelayed(startedAt, startedAt + 300_000)).toBe(true);
  });
});
