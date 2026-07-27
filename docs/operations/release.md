# Fork Desktop Release

## Current scope

`.github/workflows/release.yml` is the fork's desktop-only release path. It
creates one GitHub Release from an already-pushed immutable tag in
`ag-jin/t3code-2K`.

It publishes only the fork-owned `@ag-jin/t3code` CLI package alongside the
desktop release; it does not publish unrelated npm packages, deploy Relay or
hosted Web, write version commits, send notifications, or read signing
credentials. Do not call a release produced by this workflow a production
release until the CLI/self-update and signing requirements are completed and
verified.

## Trigger and provenance

- Only a push of `vX.Y.Z` or `vX.Y.Z-prerelease` starts the workflow.
- There is no schedule and no manual dispatch path.
- Preflight resolves the selected tag to a commit SHA. Every build and release
  job checks out that SHA, not `main` or another moving branch.
- Preflight runs check, typecheck, and test before any desktop packaging job.
- Repository protection must prevent a published release tag from being deleted
  or moved.

The repository guard is intentionally fixed to `ag-jin/t3code-2K`. A copied
workflow cannot publish from an upstream or unrelated repository.

## Build matrix

The workflow uses GitHub-hosted runners:

- macOS arm64: `macos-15`
- macOS x64: `macos-15-intel`
- Linux x64: `ubuntu-24.04`
- Windows x64: `windows-2025`

The Windows package includes a Linux `node-pty` prebuild for its WSL backend.
Each platform build receives `T3CODE_DESKTOP_UPDATE_REPOSITORY` from the current
fork repository slug, so Electron updater metadata points at the fork GitHub
Release.

## Release contents

The release job refuses to publish unless all expected groups exist:

- macOS DMGs and zip updater payloads
- Linux AppImage
- Windows NSIS executable
- Electron updater manifests and blockmaps
- `SHA256SUMS.txt` covering every uploaded release asset

The two macOS per-architecture manifests are merged before publication. GitHub
CLI creates the release with the default token of this fork repository, verifies
that the tag already exists, and targets the resolved tag commit.

## Safe rollout

1. Enable GitHub Actions in the fork and restrict release execution to trusted
   maintainers.
2. Set the fork Actions `GITHUB_TOKEN` workflow permission to read and write,
   then protect `v*` release tags against deletion and force-updates.
3. Merge the release workflow only after its focused tests and review pass.
4. After the required CLI and signing tickets are complete, create a new
   prerelease tag such as `v0.0.30-fork.1`; do not reuse an existing tag.
5. Push that tag and inspect the workflow run and GitHub Release in Chrome.
6. Confirm the uploaded installers, updater manifests, blockmaps, checksums,
   tag, and target commit are visibly correct before promoting a production tag.

## Remaining gates

- The fork publishes `@ag-jin/t3code` with the `t3code` executable. The
  development workspace package remains private so it cannot publish upstream
  `t3`; the release CLI writes the fork package metadata only for publishing.
  Installing the fork does not replace an existing upstream `t3` command. Use
  `t3code` explicitly and choose a separate `--base-dir` when its standalone
  server state must remain isolated from an existing installation.
  Configure npm OIDC trusted publishing for this repository before release; the
  workflow publishes and reads back the exact tagged version before creating a
  GitHub Release.
- Fork-owned macOS notarization and Windows Trusted Signing are required before
  calling the corresponding installers signed.
- Fork-owned Relay, Clerk, Cloudflare, and Web configuration must be added only
  by their dedicated release ticket; this workflow must not gain implicit
  production deployment behavior.
