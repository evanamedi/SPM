import { describe, expect, it } from "vitest";
import { ACTIVITIES } from "../src/domain/constants.js";
import { calculateEffortTotals, formatHours } from "../src/domain/calculations.js";

describe("effort calculations", () => {
  it("sums raw effort once by requirement and activity and formats only for display", () => {
    const project = {
      requirements: [{ id: "req-1", identifier: "R1" }, { id: "req-2", identifier: "R2" }, { id: "req-3", identifier: "R3" }],
      efforts: [
        { requirementId: "req-1", activity: ACTIVITIES[0], hours: 0 },
        { requirementId: "req-1", activity: ACTIVITIES[0], hours: 0.105 },
        { requirementId: "req-1", activity: ACTIVITIES[1], hours: 1.205 },
        { requirementId: "req-2", activity: ACTIVITIES[1], hours: 2.305 },
        { requirementId: "req-2", activity: ACTIVITIES[2], hours: 3.5 },
      ],
    };
    const totals = calculateEffortTotals(project);
    expect(totals.rows).toHaveLength(3);
    expect(totals.rows[2].total).toBe(0);
    expect(totals.byActivity[ACTIVITIES[0]]).toBeCloseTo(0.105);
    expect(totals.total).toBeCloseTo(7.115);
    expect(totals.rows.reduce((sum, row) => sum + row.total, 0)).toBeCloseTo(totals.total);
    expect(Object.values(totals.byActivity).reduce((sum, hours) => sum + hours, 0)).toBeCloseTo(totals.total);
    expect(formatHours(totals.total)).toBe("7.12");
    expect(formatHours(0)).toBe("0.00");
    expect(formatHours(1.005)).toBe("1.01");
  });

  it("matches the 286.50-hour reference activity totals", () => {
    const totals = calculateEffortTotals({
      requirements: [{ id: "req-1" }, { id: "req-2" }],
      efforts: [
        ...[34, 54, 123, 54, 21.5].map((hours, index) => ({ requirementId: "req-1", activity: ACTIVITIES[index], hours })),
        ...ACTIVITIES.map((activity) => ({ requirementId: "req-2", activity, hours: 0 })),
      ],
    });
    expect(totals.total).toBe(286.5);
    expect(ACTIVITIES.map((activity) => formatHours(totals.byActivity[activity]))).toEqual(["34.00", "54.00", "123.00", "54.00", "21.50"]);
  });
});
