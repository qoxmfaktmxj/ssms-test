import { describe, expect, it } from "vitest";

import {
  getNextFocusableIndex,
  selectEmployeeRange,
  toggleEmployeeSelection,
  toggleVisibleSelection,
} from "@/lib/employee-selection";

describe("employee selection helpers", () => {
  it("toggles a single employee id", () => {
    expect(toggleEmployeeSelection(new Set(["A"]), "A")).toEqual(new Set());
    expect(toggleEmployeeSelection(new Set(["A"]), "B")).toEqual(new Set(["A", "B"]));
  });

  it("toggles all visible ids on and off", () => {
    const visible = ["A", "B", "C"];
    expect(toggleVisibleSelection(new Set(["A"]), visible)).toEqual(new Set(["A", "B", "C"]));
    expect(toggleVisibleSelection(new Set(["A", "B", "C", "Z"]), visible)).toEqual(new Set(["Z"]));
  });

  it("extends selection across a visible range", () => {
    expect(selectEmployeeRange(new Set(["A"]), ["A", "B", "C", "D"], "A", "C")).toEqual(new Set(["A", "B", "C"]));
    expect(selectEmployeeRange(new Set(), ["A", "B", "C", "D"], "D", "B")).toEqual(new Set(["B", "C", "D"]));
  });

  it("clamps keyboard focus movement within bounds", () => {
    expect(getNextFocusableIndex(0, "up", 5)).toBe(0);
    expect(getNextFocusableIndex(0, "down", 5)).toBe(1);
    expect(getNextFocusableIndex(4, "down", 5)).toBe(4);
  });
});
