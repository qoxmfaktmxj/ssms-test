export interface GridBulkOrchestrationContract {
  selectedIds: Set<string>;
  selectionCount: number;
  getSelectionSnapshot: () => string[];
  clearSelection: () => Set<string>;
}

export function toggleRowSelection(selectedIds: Set<string>, targetId: string) {
  const next = new Set(selectedIds);
  if (next.has(targetId)) {
    next.delete(targetId);
  } else {
    next.add(targetId);
  }
  return next;
}

export function togglePageSelection(selectedIds: Set<string>, pageIds: string[]) {
  const next = new Set(selectedIds);
  const pageFullySelected = pageIds.length > 0 && pageIds.every((employeeId) => next.has(employeeId));

  if (pageFullySelected) {
    pageIds.forEach((employeeId) => next.delete(employeeId));
  } else {
    pageIds.forEach((employeeId) => next.add(employeeId));
  }

  return next;
}

export function selectRangeBetweenIds(
  selectedIds: Set<string>,
  orderedIds: string[],
  anchorId: string,
  targetId: string,
) {
  const startIndex = orderedIds.indexOf(anchorId);
  const endIndex = orderedIds.indexOf(targetId);

  if (startIndex === -1 || endIndex === -1) {
    return new Set(selectedIds);
  }

  const next = new Set(selectedIds);
  const [from, to] = startIndex <= endIndex ? [startIndex, endIndex] : [endIndex, startIndex];

  for (let index = from; index <= to; index += 1) {
    next.add(orderedIds[index]);
  }

  return next;
}

export function getNextActiveRowIndex(currentIndex: number, direction: -1 | 1, totalCount: number) {
  if (totalCount <= 0) {
    return 0;
  }

  return Math.min(totalCount - 1, Math.max(0, currentIndex + direction));
}

export function getJobPollDelay(elapsedMs: number) {
  if (elapsedMs < 10_000) {
    return 1_000;
  }

  if (elapsedMs < 30_000) {
    return 3_000;
  }

  return 10_000;
}

export function isQueuedJobDelayed(startedAt: number, now = Date.now()) {
  return now - startedAt >= 5 * 60 * 1000;
}
