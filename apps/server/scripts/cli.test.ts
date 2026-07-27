import { assert, it } from "@effect/vitest";

import { createVpPmPublishArgs } from "./cli.ts";

it("publishes the fork package rather than the private workspace package", () => {
  assert.deepEqual(
    createVpPmPublishArgs({
      access: "public",
      tag: "next",
      provenance: true,
      dryRun: true,
    }),
    [
      "publish",
      "--filter",
      "@ag-jin/t3code",
      "--access",
      "public",
      "--tag",
      "next",
      "--no-git-checks",
      "--provenance",
      "--dry-run",
    ],
  );
});
