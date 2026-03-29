import { describe, expect, it } from "vitest";

import { getPollingDelayMs, isDelayedQueuedJob } from "@/lib/employee-polling";

describe("employee polling helpers", () => {
  it("backs off polling intervals over time", () => {
    expect(getPollingDelayMs(5_000)).toBe(1_000);
    expect(getPollingDelayMs(15_000)).toBe(3_000);
    expect(getPollingDelayMs(45_000)).toBe(10_000);
  });

  it("marks queued jobs as delayed after five minutes", () => {
    expect(isDelayedQueuedJob(0, 5 * 60 * 1000 - 1, "QUEUED")).toBe(false);
    expect(isDelayedQueuedJob(0, 5 * 60 * 1000, "QUEUED")).toBe(true);
    expect(isDelayedQueuedJob(0, 5 * 60 * 1000, "RUNNING")).toBe(false);
  });
});
