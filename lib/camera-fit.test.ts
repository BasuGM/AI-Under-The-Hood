import { describe, expect, it } from "vitest";
import { fitDistance } from "./camera-fit";

describe("fitDistance", () => {
  it("grows when the viewport becomes narrower", () => {
    const wide = fitDistance(3, 35, 1.6);
    const tall = fitDistance(3, 35, 0.6);
    expect(tall).toBeGreaterThan(wide);
  });
});
