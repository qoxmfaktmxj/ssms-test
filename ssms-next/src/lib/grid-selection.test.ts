import { describe, expect, it } from "vitest";

import { selectIdRange, setIdsSelected, toggleSelectedId } from "@/lib/grid-selection";

describe("grid selection helpers", () => {
  it("toggles a single id in and out of the selection set", () => {
    const first = toggleSelectedId(new Set<string>(), "A");
    const second = toggleSelectedId(first, "A");

    expect(Array.from(first)).toEqual(["A"]);
    expect(Array.from(second)).toEqual([]);
  });

  it("selects and clears all ids for the current page", () => {
    const selected = setIdsSelected(new Set<string>(["Z"]), ["A", "B"], true);
    const cleared = setIdsSelected(selected, ["A", "B"], false);

    expect(Array.from(selected).sort()).toEqual(["A", "B", "Z"]);
    expect(Array.from(cleared)).toEqual(["Z"]);
  });

  it("extends selection across a contiguous keyboard range", () => {
    const result = selectIdRange(new Set<string>(["EMP-001"]), ["EMP-001", "EMP-002", "EMP-003", "EMP-004"], "EMP-001", "EMP-003");

    expect(Array.from(result).sort()).toEqual(["EMP-001", "EMP-002", "EMP-003"]);
  });
});
