import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { useClientSettings } from "./clientSettings";
import { resolveUiLocale, translate, type Translate, type UiLocale } from "./i18n";

export interface I18nContextValue {
  readonly locale: UiLocale;
  readonly t: Translate;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readSystemLanguages(): readonly string[] {
  if (typeof navigator === "undefined") {
    return ["en"];
  }
  return navigator.languages.length > 0 ? navigator.languages : [navigator.language];
}

export function I18nProvider({ children }: { readonly children: ReactNode }) {
  const uiLanguage = useClientSettings((settings) => settings.uiLanguage);
  const [systemLanguages, setSystemLanguages] = useState(readSystemLanguages);
  const locale = resolveUiLocale(uiLanguage, systemLanguages);

  useEffect(() => {
    if (uiLanguage !== "system") {
      return;
    }

    const handleLanguageChange = () => setSystemLanguages(readSystemLanguages());
    window.addEventListener("languagechange", handleLanguageChange);
    return () => window.removeEventListener("languagechange", handleLanguageChange);
  }, [uiLanguage]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, t: (key, values) => translate(locale, key, values) }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return value;
}
