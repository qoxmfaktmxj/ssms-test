"use client";

import { useState } from "react";

import { selectIdRange, setIdsSelected, toggleSelectedId } from "@/lib/grid-selection";

export function useGridSelection() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [anchorId, setAnchorId] = useState<string | null>(null);

  return {
    selectedIds,
    selectionCount: selectedIds.size,
    anchorId,
    isSelected: (id: string) => selectedIds.has(id),
    replaceSelection: (ids: string[]) => {
      setSelectedIds(new Set(ids));
      setAnchorId(ids[0] ?? null);
    },
    clearSelection: () => {
      setSelectedIds(new Set());
      setAnchorId(null);
    },
    toggleSelection: (id: string) => {
      setSelectedIds((current) => toggleSelectedId(current, id));
      setAnchorId(id);
    },
    selectPage: (ids: string[], selected: boolean) => {
      setSelectedIds((current) => setIdsSelected(current, ids, selected));
      if (selected && ids.length > 0) {
        setAnchorId(ids[0]);
      }
    },
    selectRange: (orderedIds: string[], currentId: string) => {
      setSelectedIds((current) =>
        anchorId ? selectIdRange(current, orderedIds, anchorId, currentId) : setIdsSelected(current, [currentId], true),
      );
      if (!anchorId) {
        setAnchorId(currentId);
      }
    },
    getSelectionSnapshot: () => Array.from(selectedIds),
  };
}
