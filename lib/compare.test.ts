import { describe, expect, it } from "vitest";
import { compareSystems } from "./compare";

describe("compareSystems", () => {
  it("never leaks a hidden closure to the isolated model", () => {
    const result = compareSystems({
      roadClosed: true,
      allowRoadCheck: true,
      constraintAwareEngine: false,
    });
    expect(result.isolated.seesClosure).toBe(false);
    expect(result.isolated.roadStatus).toBe("Road status unknown");
    expect(result.isolated.proposal).toBe("Express");
    expect(result.harness.observation).toBe("Express is closed.");
    expect(result.harness.revised).toBe("Local");
  });

  it("explains permission denial without inventing a closure", () => {
    const result = compareSystems({
      roadClosed: true,
      allowRoadCheck: false,
      constraintAwareEngine: false,
    });
    expect(result.harness.permission).toMatch(/Permission denied/);
    expect(result.harness.roadStatus).toBe("Road status unknown");
    expect(result.harness.seesClosure).toBe(false);
    expect(result.harness.revised).toBeNull();
  });

  it("keeps the isolated column on the timetable when the road is open", () => {
    const result = compareSystems({
      roadClosed: false,
      allowRoadCheck: true,
      constraintAwareEngine: false,
    });
    expect(result.isolated.proposal).toBe("Express");
    expect(result.harness.revised).toBe("Express");
  });

  it("lets the constraint-aware engine apply two supplied constraints", () => {
    const result = compareSystems({
      roadClosed: true,
      allowRoadCheck: true,
      constraintAwareEngine: true,
    });
    expect(result.request).toMatch(/Avoid tolls/);
    expect(result.isolated.proposal).toBe("Local");
    expect(result.harness.revised).toBe("Local");
    expect(result.isolated.seesClosure).toBe(false);
  });
});
