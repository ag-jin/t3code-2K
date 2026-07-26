import { describe, expect, it } from "vite-plus/test";

import { resolveUiLocale, translate, type MessageKey } from "./i18n";

describe("resolveUiLocale", () => {
  it("uses simplified Chinese when the system language is Chinese", () => {
    expect(resolveUiLocale("system", ["zh-Hans-CN", "en-US"])).toBe("zh-CN");
  });

  it("respects an English primary language even when Chinese is a fallback", () => {
    expect(resolveUiLocale("system", ["en-US", "zh-CN"])).toBe("en");
  });
});

describe("translate", () => {
  it("returns the simplified Chinese settings title", () => {
    expect(translate("zh-CN", "settings.title")).toBe("设置");
    expect(translate("zh-CN", "settings.nav.providers")).toBe("提供商");
    expect(translate("zh-CN", "settings.providers.title")).toBe("提供商");
    expect(translate("zh-CN", "sidebar.toggleMain")).toBe("切换主侧栏");
  });

  it("interpolates a provider name in simplified Chinese", () => {
    expect(translate("zh-CN", "settings.providers.enableProvider", { provider: "Codex" })).toBe(
      "启用 Codex",
    );
  });

  it("returns the simplified Chinese version control section title", () => {
    const key: MessageKey = "settings.sourceControl.versionControl";
    expect(translate("zh-CN", key)).toBe("版本控制");
  });

  it("returns simplified Chinese source control status labels", () => {
    const available: MessageKey = "settings.sourceControl.status.available";
    const authenticated: MessageKey = "settings.sourceControl.status.authenticated";
    const notAuthenticated: MessageKey = "settings.sourceControl.status.notAuthenticated";
    const comingSoon: MessageKey = "settings.sourceControl.status.comingSoon";

    expect(translate("zh-CN", available)).toBe("可用");
    expect(translate("zh-CN", authenticated)).toBe("已认证");
    expect(translate("zh-CN", notAuthenticated)).toBe("未认证");
    expect(translate("zh-CN", comingSoon)).toBe("即将推出");
  });

  it("interpolates simplified Chinese source control guidance", () => {
    const comingSoon: MessageKey = "settings.sourceControl.supportComingSoon";
    const unavailable: MessageKey = "settings.sourceControl.unavailableOnServer";
    const gitlabHint: MessageKey = "settings.sourceControl.install.gitlab";

    expect(translate("zh-CN", comingSoon, { provider: "Jujutsu" })).toBe("即将支持 Jujutsu。");
    expect(translate("zh-CN", unavailable, { hint: "请安装 glab。" })).toBe(
      "此服务器上不可用：请安装 glab。",
    );
    expect(translate("zh-CN", gitlabHint)).toContain("`glab`");
  });

  it("returns simplified Chinese source control controls", () => {
    const providers: MessageKey = "settings.sourceControl.providers";
    const fetchInterval: MessageKey = "settings.sourceControl.fetchInterval";
    const rescan: MessageKey = "settings.sourceControl.rescan";
    const nothingDetected: MessageKey = "settings.sourceControl.nothingDetected";

    expect(translate("zh-CN", providers)).toBe("源代码管理提供商");
    expect(translate("zh-CN", fetchInterval)).toBe("抓取间隔");
    expect(translate("zh-CN", rescan)).toBe("重新扫描服务器环境");
    expect(translate("zh-CN", nothingDetected)).toBe("尚未检测到任何工具");
  });

  it("returns simplified Chinese desktop update and diagnostics copy", () => {
    const updateTrack: MessageKey = "settings.update.track";
    const checkForUpdates: MessageKey = "settings.update.checkForUpdates";
    const installConfirmation: MessageKey = "settings.update.installConfirmationWithVersion";
    const localTraceFile: MessageKey = "settings.diagnostics.localTraceFile";

    expect(translate("zh-CN", updateTrack)).toBe("更新通道");
    expect(translate("zh-CN", checkForUpdates)).toBe("检查更新");
    expect(translate("zh-CN", installConfirmation, { version: "v1.2.3" })).toContain("v1.2.3");
    expect(translate("zh-CN", localTraceFile)).toBe("本地追踪文件");
  });

  it("returns simplified Chinese provider update and optional-field copy", () => {
    const installVersion: MessageKey = "settings.providers.installVersion";
    const installLatest: MessageKey = "settings.providers.installLatest";
    const optional: MessageKey = "settings.providers.field.optional";

    expect(translate("zh-CN", installVersion, { version: "v2.0.0" })).toBe(
      "有可用更新：请安装 v2.0.0。",
    );
    expect(translate("zh-CN", installLatest)).toBe("有可用更新：请安装最新的提供商版本。");
    expect(translate("zh-CN", optional)).toBe("可选");
  });

  it("returns simplified Chinese model picker controls and traits", () => {
    const searchModels: MessageKey = "modelPicker.search";
    const favorites: MessageKey = "modelPicker.favorites";
    const addFavorite: MessageKey = "modelPicker.addFavorite";
    const defaultOption: MessageKey = "traits.default";
    const fast: MessageKey = "traits.fast";
    const reasoning: MessageKey = "traits.label.reasoning";
    const serviceTier: MessageKey = "traits.label.serviceTier";

    expect(translate("zh-CN", searchModels)).toBe("搜索模型...");
    expect(translate("zh-CN", favorites)).toBe("收藏");
    expect(translate("zh-CN", addFavorite)).toBe("加入收藏");
    expect(translate("zh-CN", defaultOption)).toBe("默认");
    expect(translate("zh-CN", fast)).toBe("快速");
    expect(translate("zh-CN", reasoning)).toBe("推理");
    expect(translate("zh-CN", serviceTier)).toBe("服务等级");
  });
});
