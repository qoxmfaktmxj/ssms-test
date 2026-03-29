import { describe, expect, it } from "vitest";

import { forceEnterCdOnData } from "@/lib/scoped-prisma";

describe("forceEnterCdOnData", () => {
  it("overrides tenant values in single-record payloads", () => {
    expect(
      forceEnterCdOnData(
        {
          enterCd: "OTHER",
          employeeId: "ENT01-00001",
        },
        "ENT01",
      ),
    ).toEqual({
      enterCd: "ENT01",
      employeeId: "ENT01-00001",
    });
  });

  it("overrides tenant values in batch payloads", () => {
    expect(
      forceEnterCdOnData(
        [
          { enterCd: "OTHER", employeeId: "ENT01-00001" },
          { employeeId: "ENT01-00002" },
        ],
        "ENT01",
      ),
    ).toEqual([
      { enterCd: "ENT01", employeeId: "ENT01-00001" },
      { enterCd: "ENT01", employeeId: "ENT01-00002" },
    ]);
  });
});
