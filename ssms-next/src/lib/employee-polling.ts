export function getPollingDelayMs(elapsedMs: number) {
  if (elapsedMs < 10_000) {
    return 1_000;
  }

  if (elapsedMs < 30_000) {
    return 3_000;
  }

  return 10_000;
}

export function isDelayedQueuedJob(startedAt: number, now: number, status: "QUEUED" | "RUNNING") {
  return status === "QUEUED" && now - startedAt >= 5 * 60 * 1000;
}
