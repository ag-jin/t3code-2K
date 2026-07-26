import type { DesktopUpdateActionResult, DesktopUpdateState } from "@t3tools/contracts";
import { translateEnglish, type Translate } from "../i18n";
import { isWindowsPlatform } from "../lib/utils";

export type DesktopUpdateButtonAction = "download" | "install" | "none";

export function resolveDesktopUpdateButtonAction(
  state: DesktopUpdateState,
): DesktopUpdateButtonAction {
  if (state.downloadedVersion) {
    return "install";
  }
  if (state.status === "available") {
    return "download";
  }
  if (state.status === "error") {
    if (state.errorContext === "download" && state.availableVersion) {
      return "download";
    }
  }
  return "none";
}

export function shouldShowDesktopUpdateButton(state: DesktopUpdateState | null): boolean {
  if (!state || !state.enabled) {
    return false;
  }
  if (state.status === "downloading") {
    return true;
  }
  return resolveDesktopUpdateButtonAction(state) !== "none";
}

export function shouldShowArm64IntelBuildWarning(state: DesktopUpdateState | null): boolean {
  return state?.hostArch === "arm64" && state.appArch === "x64";
}

export function isDesktopUpdateButtonDisabled(state: DesktopUpdateState | null): boolean {
  return state?.status === "downloading";
}

export function getArm64IntelBuildWarningDescription(state: DesktopUpdateState): string {
  if (!shouldShowArm64IntelBuildWarning(state)) {
    return "This install is using the correct architecture.";
  }

  const action = resolveDesktopUpdateButtonAction(state);
  if (action === "download") {
    return "This Mac has Apple Silicon, but T3 Code is still running the Intel build under Rosetta. Download the available update to switch to the native Apple Silicon build.";
  }
  if (action === "install") {
    return "This Mac has Apple Silicon, but T3 Code is still running the Intel build under Rosetta. Restart to install the downloaded Apple Silicon build.";
  }
  return "This Mac has Apple Silicon, but T3 Code is still running the Intel build under Rosetta. The next app update will replace it with the native Apple Silicon build.";
}

export function getDesktopUpdateButtonTooltip(
  state: DesktopUpdateState,
  t: Translate = translateEnglish,
): string {
  if (state.status === "available") {
    return state.availableVersion
      ? t("settings.update.tooltip.readyVersion", { version: state.availableVersion })
      : t("settings.update.tooltip.ready");
  }
  if (state.status === "downloading") {
    return typeof state.downloadPercent === "number"
      ? t("settings.update.tooltip.downloadingPercent", {
          percent: Math.floor(state.downloadPercent),
        })
      : t("settings.update.tooltip.downloading");
  }
  if (state.status === "downloaded") {
    const version = state.downloadedVersion ?? state.availableVersion;
    return version
      ? t("settings.update.tooltip.downloadedVersion", { version })
      : t("settings.update.tooltip.downloaded");
  }
  if (state.status === "error") {
    if (state.errorContext === "download" && state.availableVersion) {
      return t("settings.update.tooltip.downloadRetry", { version: state.availableVersion });
    }
    if (state.errorContext === "install" && state.downloadedVersion) {
      return t("settings.update.tooltip.installRetry", { version: state.downloadedVersion });
    }
    return state.message ?? t("settings.update.failed");
  }
  return t("settings.update.tooltip.upToDate");
}

export function getDesktopUpdateInstallConfirmationMessage(
  state: Pick<DesktopUpdateState, "availableVersion" | "downloadedVersion">,
  platform = "",
  t: Translate = translateEnglish,
): string {
  const version = state.downloadedVersion ?? state.availableVersion;
  const lines = [
    version
      ? t("settings.update.installConfirmationWithVersion", { version })
      : t("settings.update.installConfirmation"),
    t("settings.update.runningTasksInterrupted"),
  ];
  if (isWindowsPlatform(platform)) {
    lines.push(t("settings.update.windowsSilentInstallWarning"));
  }
  return lines.join("\n\n");
}

export function getDesktopUpdateActionError(result: DesktopUpdateActionResult): string | null {
  if (!result.accepted || result.completed) return null;
  if (typeof result.state.message !== "string") return null;
  const message = result.state.message.trim();
  return message.length > 0 ? message : null;
}

export function shouldToastDesktopUpdateActionResult(result: DesktopUpdateActionResult): boolean {
  return getDesktopUpdateActionError(result) !== null;
}

export function shouldHighlightDesktopUpdateError(state: DesktopUpdateState | null): boolean {
  if (!state || state.status !== "error") return false;
  return state.errorContext === "download" || state.errorContext === "install";
}

export function canCheckForUpdate(state: DesktopUpdateState | null): boolean {
  if (!state || !state.enabled) return false;
  return (
    state.status !== "checking" &&
    state.status !== "downloading" &&
    state.status !== "downloaded" &&
    state.status !== "disabled"
  );
}
