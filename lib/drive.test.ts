import { describe, expect, it } from "vitest";
import { driveSteps, planDrive } from "./drive";

const open = { express: false, local: false, detour: false };

describe("planDrive", () => {
  it("parks when the destination is missing", () => {
    const plan = planDrive({ scenario: "somewhere", roadChecks: true, closures: open });
    expect(plan.parked).toBe(true);
    expect(plan.selected).toBeNull();
  });

  it("picks Express by the disclosed fastest-route default", () => {
    const plan = planDrive({ scenario: "bengaluru", roadChecks: false, closures: open });
    expect(plan.selected).toBe("express");
    expect(plan.fastestDefault).toBe(true);
    expect(plan.explanation).toMatch(/fastest available route/);
  });

  it("selects Local for the toll and arrival constraints", () => {
    const plan = planDrive({ scenario: "constraints", roadChecks: true, closures: open });
    expect(plan.selected).toBe("local");
  });

  it("reports impossible constraints when Local is closed", () => {
    const plan = planDrive({
      scenario: "constraints",
      roadChecks: true,
      closures: { ...open, local: true },
    });
    expect(plan.impossible).toBe(true);
    expect(plan.selected).toBeNull();
  });

  it("accepts an explicit relaxation after an impossible plan", () => {
    const later = planDrive({
      scenario: "constraints",
      roadChecks: true,
      closures: { ...open, local: true },
      relax: "arrive-later",
    });
    expect(later.selected).toBe("detour");

    const tolls = planDrive({
      scenario: "constraints",
      roadChecks: true,
      closures: { ...open, local: true },
      relax: "allow-tolls",
    });
    expect(tolls.selected).toBe("express");
  });

  it("does not use hidden closures when road checks are off", () => {
    const plan = planDrive({
      scenario: "bengaluru",
      roadChecks: false,
      closures: { ...open, express: true },
    });
    expect(plan.selected).toBe("express");
  });

  it("builds six announced stepper stages", () => {
    const plan = planDrive({ scenario: "bengaluru", roadChecks: true, closures: open });
    expect(driveSteps(plan, true)).toHaveLength(6);
  });
});
