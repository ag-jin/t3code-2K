import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { RouterProvider } from "@tanstack/react-router";
import { describe, expect, it } from "vite-plus/test";

import { ElectronBrowserHost } from "./browser/ElectronBrowserHost";
import { PreviewAutomationHosts } from "./components/preview/PreviewAutomationHosts";
import { I18nProvider } from "./i18n-react";
import { AppAtomRegistryProvider } from "./rpc/atomRegistry";
import type { AppRouter } from "./router";
import { AppRoot } from "./AppRoot";

describe("AppRoot", () => {
  it("shares the application atom registry with routed UI and renderer-wide desktop hosts", () => {
    const root = AppRoot({ router: {} as AppRouter });

    expect(root.type).toBe(AppAtomRegistryProvider);
    const children = Children.toArray(
      (root as ReactElement<{ readonly children: ReactNode }>).props.children,
    );
    expect(children).toHaveLength(1);
    expect(isValidElement(children[0]) && children[0].type).toBe(I18nProvider);

    const i18nChildren = Children.toArray(
      (children[0] as ReactElement<{ readonly children: ReactNode }>).props.children,
    );
    expect(i18nChildren).toHaveLength(3);
    expect(isValidElement(i18nChildren[0]) && i18nChildren[0].type).toBe(RouterProvider);
    expect(isValidElement(i18nChildren[1]) && i18nChildren[1].type).toBe(PreviewAutomationHosts);
    expect(isValidElement(i18nChildren[2]) && i18nChildren[2].type).toBe(ElectronBrowserHost);
  });
});
