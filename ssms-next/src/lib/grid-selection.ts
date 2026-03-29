export function toggleSelectedId(current: Set<string>, id: string) {
  const next = new Set(current);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

export function setIdsSelected(current: Set<string>, ids: string[], selected: boolean) {
  const next = new Set(current);

  for (const id of ids) {
    if (selected) {
      next.add(id);
    } else {
      next.delete(id);
    }
  }

  return next;
}

export function selectIdRange(current: Set<string>, orderedIds: string[], anchorId: string, currentId: string) {
  const anchorIndex = orderedIds.indexOf(anchorId);
  const currentIndex = orderedIds.indexOf(currentId);

  if (anchorIndex === -1 || currentIndex === -1) {
    return current;
  }

  const [start, end] = anchorIndex < currentIndex ? [anchorIndex, currentIndex] : [currentIndex, anchorIndex];
  return setIdsSelected(current, orderedIds.slice(start, end + 1), true);
}
