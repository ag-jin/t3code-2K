import { assert, it } from "@effect/vitest";

import serverPackageJson from "../package.json" with { type: "json" };
import {
  forkServerCliBinary,
  forkServerPackageName,
  forkServerRepositoryUrl,
} from "./packageIdentity.ts";

it("keeps the workspace package private while publishing the fork-owned CLI identity", () => {
  assert.equal(serverPackageJson.name, "t3");
  assert.equal(serverPackageJson.private, true);
  assert.equal(serverPackageJson.repository.url, forkServerRepositoryUrl);
  assert.equal(forkServerPackageName, "@ag-jin/t3code");
  assert.equal(forkServerCliBinary, "t3code");
});
