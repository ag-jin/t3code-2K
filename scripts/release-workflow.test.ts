import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { it } from "@effect/vitest";

const workflow = readFileSync(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");

it("defines a fork-only desktop release from an immutable version tag", () => {
  assert.match(workflow, /^on:\n  push:\n    tags:\n      - "v\*\.\*\.\*"/m);
  assert.doesNotMatch(workflow, /^  schedule:/m);
  assert.doesNotMatch(workflow, /^  workflow_dispatch:/m);
  assert.match(workflow, /Nightly tags are not accepted by the fork desktop release workflow\./);

  const immutableCheckout = "ref: ${{ needs.preflight.outputs.commit_sha }}";
  assert.ok(
    (
      workflow.match(new RegExp(immutableCheckout.replace(/[.$*+?()[\]{}|^\\]/g, "\\$&"), "g")) ??
      []
    ).length >= 2,
  );
  assert.match(workflow, /git rev-parse "\$\{GITHUB_REF\}\^\{commit\}"/);

  for (const runner of ["macos-15", "macos-15-intel", "ubuntu-24.04", "windows-2025"]) {
    assert.match(workflow, new RegExp(`runner: ${runner}`));
  }

  for (const artifactPattern of ["*.dmg", "*.zip", "*.AppImage", "*.exe", "*.blockmap", "*.yml"]) {
    assert.match(workflow, new RegExp(artifactPattern.replace(/[.$*+?()[\]{}|^\\]/g, "\\$&")));
  }
  assert.match(workflow, /SHA256SUMS\.txt/);
  assert.match(workflow, /gh release create/);
  assert.match(workflow, /--verify-tag/);
  assert.match(workflow, /GH_REPO: \$\{\{ github\.repository \}\}/);
  assert.match(workflow, /- name: Check\n        run: vp check/);
  assert.match(workflow, /- name: Typecheck\n        run: vp run typecheck/);
  assert.match(workflow, /- name: Test\n        run: vp run test/);

  assert.doesNotMatch(
    workflow,
    /blacksmith|pingdotgg|t3\.codes|publish_cli|deploy_web|relay_public_config|create-github-app-token/i,
  );
});
