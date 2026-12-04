import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/useLanguage.js";

const options = [
  { language: "en", code: "EN", name: "English" },
  { language: "de-AT", code: "DE", name: "Deutsch" },
];

export function LanguageToggle() {
  const { language, selectLanguage, t } = useLanguage();

  return (
    <div role="group" aria-label={t("common.language")} className="inline-flex items-center gap-0.5">
      {options.map((option) => (
        <Button
          key={option.language}
          type="button"
          lang={option.language}
          aria-label={option.name}
          aria-pressed={language === option.language}
          variant={language === option.language ? "default" : "outline"}
          className="min-w-9 px-1.5 text-xs motion-reduce:transition-none"
          onClick={() => selectLanguage(option.language)}
        >
          {option.code}
        </Button>
      ))}
    </div>
  );
}
