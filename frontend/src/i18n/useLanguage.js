import { useContext } from "react";
import { LanguageContext } from "./language-context.js";

export function useLanguage() {
  const language = useContext(LanguageContext);
  if (!language) throw new Error("useLanguage must be used within LanguageProvider");
  return language;
}
