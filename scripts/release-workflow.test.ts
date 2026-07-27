import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";

it.layer(NodeServices.layer)("fork release workflow", (it) => {
  it.effect("defines a fork-only desktop release from an immutable version tag", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const workflowPath = yield* path.fromFileUrl(
        new URL("../.github/workflows/release.yml", import.meta.url),
      );
      const workflow = yield* fs.readFileString(workflowPath);

      assert.match(workflow, /^on:\n  push:\n    tags:\n      - "v\*\.\*\.\*"/m);
      assert.notMatch(workflow, /^  schedule:/m);
      assert.notMatch(workflow, /^  workflow_dispatch:/m);
      assert.match(
        workflow,
        /Nightly tags are not accepted by the fork desktop release workflow\./,
      );

      const immutableCheckout = "ref: ${{ needs.preflight.outputs.commit_sha }}";
      assert.isTrue(
        (
          workflow.match(
            new RegExp(immutableCheckout.replace(/[.$*+?()[\]{}|^\\]/g, "\\$&"), "g"),
          ) ?? []
        ).length >= 2,
      );
      assert.match(workflow, /git rev-parse "\$\{GITHUB_REF\}\^\{commit\}"/);

      for (const runner of ["macos-15", "macos-15-intel", "ubuntu-24.04", "windows-2025"]) {
        assert.match(workflow, new RegExp(`runner: ${runner}`));
      }

      for (const artifactPattern of [
        "*.dmg",
        "*.zip",
        "*.AppImage",
        "*.exe",
        "*.blockmap",
        "*.yml",
      ]) {
        assert.match(workflow, new RegExp(artifactPattern.replace(/[.$*+?()[\]{}|^\\]/g, "\\$&")));
      }
      assert.match(workflow, /SHA256SUMS\.txt/);
      assert.match(workflow, /gh release create/);
      assert.match(workflow, /--verify-tag/);
      assert.match(workflow, /GH_REPO: \$\{\{ github\.repository \}\}/);
      assert.match(workflow, /- name: Check\n        run: vp check/);
      assert.match(workflow, /- name: Typecheck\n        run: vp run typecheck/);
      assert.match(workflow, /- name: Test\n        run: vp run test/);
      assert.match(workflow, /publish_fork_cli:/);
      assert.match(workflow, /needs: \[preflight, build, publish_fork_cli\]/);
      assert.match(workflow, /needs\.publish_fork_cli\.result == 'success'/);
      assert.match(workflow, /id-token: write/);
      assert.match(
        workflow,
        /node apps\/server\/scripts\/cli\.ts publish --tag "\$dist_tag" --app-version "\$VERSION" --provenance --verbose/,
      );
      assert.match(workflow, /npm view "@ag-jin\/t3code@\$\{VERSION\}" version/);

      assert.notMatch(
        workflow,
        /blacksmith|pingdotgg|t3\.codes|publish_cli|deploy_web|relay_public_config|create-github-app-token/i,
      );
    }),
  );
});
