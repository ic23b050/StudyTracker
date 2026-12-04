import { formatNumber } from "@/i18n/translate.js";
import { useLanguage } from "@/i18n/useLanguage.js";

function Stat({ label, value, icon: Icon }) {
  const { language, t } = useLanguage();

  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="mb-2 flex items-center justify-between gap-1">
        <p className="min-w-0 text-sm text-muted-foreground wrap-anywhere">{label}</p>
        {Icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />}
      </div>
      <p className="text-lg font-semibold wrap-anywhere">
        {typeof value === "number" ? formatNumber(language, value) : (value ?? t("clash.stats.missing"))}
      </p>
    </div>
  );
}

export default Stat;
