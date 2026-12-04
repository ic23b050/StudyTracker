import { useLayoutEffect, useState } from "react";
import { LanguageContext } from "./language-context.js";
import { getInitialLanguage, normalizeLanguage, saveLanguage } from "./language.js";
import { createTranslator } from "./translate.js";

const getStorage = () => window.localStorage;

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => getInitialLanguage(navigator, getStorage));

  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function selectLanguage(value) {
    const selected = normalizeLanguage(value);
    if (!selected) return;

    setLanguage(selected);
    saveLanguage(selected, getStorage);
  }

  return (
    <LanguageContext.Provider value={{ language, selectLanguage, t: createTranslator(language) }}>
      {children}
    </LanguageContext.Provider>
  );
}
