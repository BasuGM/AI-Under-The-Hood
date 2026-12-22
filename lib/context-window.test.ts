import { describe, expect, it } from "vitest";
import { packContext } from "./context-window";

describe("packContext", () => {
  it("fits only the newest 2K document in a 4K window", () => {
    const packed = packContext("4k");
    expect(packed.budget).toBe(3072);
    expect(packed.documents.filter((doc) => doc.fits).map((doc) => doc.id)).toEqual(["note"]);
  });

  it("fits 2K and 8K in a 32K window and stops before 40K", () => {
    const packed = packContext("32k");
    expect(packed.documents.filter((doc) => doc.fits).map((doc) => doc.id)).toEqual([
      "note",
      "bulletin",
    ]);
  });

  it("fits three documents in 128K and all four in 1M", () => {
    expect(packContext("128k").documents.filter((doc) => doc.fits)).toHaveLength(3);
    expect(packContext("1m").documents.filter((doc) => doc.fits)).toHaveLength(4);
  });
});
