import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";

it.layer(NodeServices.layer)("fork CI runner workflow", (it) => {
  it.effect("uses GitHub-hosted runners for every fork CI job", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const workflowPath = yield* path.fromFileUrl(
        new URL("../.github/workflows/ci.yml", import.meta.url),
      );
      const workflow = yield* fs.readFileString(workflowPath);

      assert.notInclude(workflow.toLowerCase(), "blacksmith-");
      assert.match(workflow, /name: Check\n    runs-on: ubuntu-24\.04/);
      assert.match(workflow, /name: Test\n    runs-on: ubuntu-24\.04/);
      assert.match(workflow, /name: Mobile Native Static Analysis\n    runs-on: macos-15/);
      assert.match(workflow, /name: Release Smoke\n    runs-on: ubuntu-24\.04/);
    }),
  );
});
