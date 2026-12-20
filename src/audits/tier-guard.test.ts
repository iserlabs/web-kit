import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const bin = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "bin", "web-kit.mjs");

describe("web-kit audit --tier", () => {
  it("refuses a tier that does not exist instead of running the required set", () => {
    const r = spawnSync(process.execPath, [bin, "audit", "--tier", "browser"], {
      encoding: "utf8",
    });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('there is no "browser" tier');
    expect(r.stdout).not.toContain("OK");
  });
});
