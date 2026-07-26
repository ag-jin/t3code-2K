import { describe, expect, it } from "vite-plus/test";
import type { ProviderOptionDescriptor } from "@t3tools/contracts";
import { translate } from "~/i18n";
import { buildTraitsTriggerDisplay } from "./TraitsPicker";

function selectDescriptor(
  id: string,
  options: ReadonlyArray<{ id: string; label: string }>,
  currentValue: string,
): Extract<ProviderOptionDescriptor, { type: "select" }> {
  return { id, label: id, type: "select", options: [...options], currentValue };
}

function fastModeDescriptor(
  currentValue: boolean,
): Extract<ProviderOptionDescriptor, { type: "boolean" }> {
  return { id: "fastMode", label: "Fast Mode", type: "boolean", currentValue };
}

const EFFORT = selectDescriptor(
  "effort",
  [
    { id: "high", label: "High" },
    { id: "max", label: "Max" },
  ],
  "high",
);
const CONTEXT_WINDOW = selectDescriptor(
  "contextWindow",
  [
    { id: "200k", label: "200k" },
    { id: "1m", label: "1M" },
  ],
  "1m",
);

function display(descriptors: ReadonlyArray<ProviderOptionDescriptor>, fastModeEnabled: boolean) {
  return buildTraitsTriggerDisplay({
    descriptors,
    primarySelectDescriptorId: "effort",
    ultrathinkPromptControlled: false,
    fastModeEnabled,
  });
}

describe("buildTraitsTriggerDisplay", () => {
  it("omits fast mode from the label entirely when it is off", () => {
    expect(display([EFFORT, fastModeDescriptor(false), CONTEXT_WINDOW], false)).toEqual({
      label: "High · 1M",
      showFastModeIcon: false,
    });
  });

  it("shows the bolt instead of a text label when fast mode is on", () => {
    expect(display([EFFORT, fastModeDescriptor(true), CONTEXT_WINDOW], true)).toEqual({
      label: "High · 1M",
      showFastModeIcon: true,
    });
  });

  it("keeps non-fastMode booleans as text labels", () => {
    const thinking: Extract<ProviderOptionDescriptor, { type: "boolean" }> = {
      id: "thinking",
      label: "Thinking",
      type: "boolean",
      currentValue: true,
    };
    expect(display([EFFORT, thinking], false)).toEqual({
      label: "High · Thinking On",
      showFastModeIcon: false,
    });
  });

  it("falls back to a text label when fast mode is the only trait", () => {
    expect(display([fastModeDescriptor(true)], true)).toEqual({
      label: "Fast",
      showFastModeIcon: false,
    });
    expect(display([fastModeDescriptor(false)], false)).toEqual({
      label: "Normal",
      showFastModeIcon: false,
    });
  });

  it("stays blank when descriptors resolve to no label and there is no fast mode", () => {
    // A select with neither a currentValue nor an isDefault option yields no
    // label. Without a fastMode descriptor present that must stay blank rather
    // than falling through to a bogus "Normal".
    const unresolved: Extract<ProviderOptionDescriptor, { type: "select" }> = {
      id: "effort",
      label: "effort",
      type: "select",
      options: [
        { id: "low", label: "Low" },
        { id: "high", label: "High" },
      ],
    };
    expect(display([unresolved], false)).toEqual({ label: "", showFastModeIcon: false });
  });

  it("still renders the prompt-controlled ultrathink label alongside the bolt", () => {
    expect(
      buildTraitsTriggerDisplay({
        descriptors: [EFFORT, fastModeDescriptor(true)],
        primarySelectDescriptorId: "effort",
        ultrathinkPromptControlled: true,
        fastModeEnabled: true,
      }),
    ).toEqual({ label: "Ultrathink", showFastModeIcon: true });
  });

  it("localizes known trait labels while preserving unknown provider labels", () => {
    const customAgent: Extract<ProviderOptionDescriptor, { type: "select" }> = {
      id: "agent",
      label: "Agent",
      type: "select",
      options: [{ id: "custom", label: "Custom Agent" }],
      currentValue: "custom",
    };
    const thinking: Extract<ProviderOptionDescriptor, { type: "boolean" }> = {
      id: "thinking",
      label: "Thinking",
      type: "boolean",
      currentValue: true,
    };

    expect(
      buildTraitsTriggerDisplay({
        descriptors: [EFFORT, customAgent, thinking],
        primarySelectDescriptorId: "effort",
        ultrathinkPromptControlled: false,
        fastModeEnabled: false,
        t: (key, values) => translate("zh-CN", key, values),
      }),
    ).toEqual({ label: "高 · Custom Agent · 思考 开启", showFastModeIcon: false });
  });

  it("uses the stable option id when a provider changes its display label", () => {
    const renamedReasoning = selectDescriptor(
      "effort",
      [{ id: "high", label: "Provider-specific high label" }],
      "high",
    );
    const flexTier = selectDescriptor(
      "serviceTier",
      [{ id: "flex", label: "Provider-specific flex label" }],
      "flex",
    );
    const ultracodeEffort = selectDescriptor(
      "effort",
      [{ id: "ultracode", label: "Provider-specific ultracode label" }],
      "ultracode",
    );

    expect(
      buildTraitsTriggerDisplay({
        descriptors: [renamedReasoning, flexTier, ultracodeEffort],
        primarySelectDescriptorId: "effort",
        ultrathinkPromptControlled: false,
        fastModeEnabled: false,
        t: (key, values) => translate("zh-CN", key, values),
      }),
    ).toEqual({ label: "高 · 弹性 · 超级编码", showFastModeIcon: false });
  });

  it("localizes known OpenCode agent modes while preserving custom agent names", () => {
    const plannedAgent = selectDescriptor(
      "agent",
      [{ id: "plan", label: "Provider-specific plan label" }],
      "plan",
    );
    const customAgent = selectDescriptor(
      "agent",
      [{ id: "custom-agent", label: "Custom Agent" }],
      "custom-agent",
    );

    expect(
      buildTraitsTriggerDisplay({
        descriptors: [plannedAgent, customAgent],
        primarySelectDescriptorId: "agent",
        ultrathinkPromptControlled: false,
        fastModeEnabled: false,
        t: (key, values) => translate("zh-CN", key, values),
      }),
    ).toEqual({ label: "规划 · Custom Agent", showFastModeIcon: false });
  });
});
