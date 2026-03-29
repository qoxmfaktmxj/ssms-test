export function toggleEmployeeSelection(current: Set<string>, employeeId: string) {
  const next = new Set(current);

  if (next.has(employeeId)) {
    next.delete(employeeId);
  } else {
    next.add(employeeId);
  }

  return next;
}

export function toggleVisibleSelection(current: Set<string>, visibleIds: string[]) {
  const next = new Set(current);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((employeeId) => next.has(employeeId));

  if (allVisibleSelected) {
    visibleIds.forEach((employeeId) => next.delete(employeeId));
  } else {
    visibleIds.forEach((employeeId) => next.add(employeeId));
  }

  return next;
}

export function selectEmployeeRange(current: Set<string>, visibleIds: string[], anchorId: string, targetId: string) {
  const next = new Set(current);
  const anchorIndex = visibleIds.indexOf(anchorId);
  const targetIndex = visibleIds.indexOf(targetId);

  if (anchorIndex < 0 || targetIndex < 0) {
    return next;
  }

  const [start, end] = anchorIndex < targetIndex ? [anchorIndex, targetIndex] : [targetIndex, anchorIndex];
  visibleIds.slice(start, end + 1).forEach((employeeId) => next.add(employeeId));

  return next;
}

export function getNextFocusableIndex(currentIndex: number, direction: "up" | "down", total: number) {
  if (total <= 0) {
    return -1;
  }

  if (direction === "down") {
    return Math.min(currentIndex + 1, total - 1);
  }

  return Math.max(currentIndex - 1, 0);
}
