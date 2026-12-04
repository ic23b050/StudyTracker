import { useId } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getFormattingLocale } from "@/i18n/language.js";
import { formatNumber } from "@/i18n/translate.js";
import { useLanguage } from "@/i18n/useLanguage.js";

function Stats({ total, completed, open }) {
  const { language, t } = useLanguage();
  const summaryId = useId();
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  const stats = [
    { key: "total", value: total },
    { key: "completed", value: completed },
    { key: "open", value: open },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map(({ key, value }) => (
        <Card key={key}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t(`tasks.stats.${key}.title`)}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="text-3xl font-bold tracking-tight">
              {formatNumber(language, value)}
            </div>

            <p className="mt-1 text-xs text-muted-foreground">
              {t(`tasks.stats.${key}.description`)}
            </p>
          </CardContent>
        </Card>
      ))}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("tasks.stats.rate")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold tracking-tight">
            {formatNumber(language, completionRate / 100, { style: "percent" })}
          </div>
          <Progress
            value={completionRate}
            locale={getFormattingLocale(language)}
            aria-label={t("tasks.stats.rateLabel")}
            aria-describedby={summaryId}
            className="mt-2"
          />
          <p id={summaryId} className="mt-1 text-xs text-muted-foreground">
            {t("tasks.stats.summary", {
              count: total,
              completed: formatNumber(language, completed),
              total: formatNumber(language, total),
            })}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default Stats;
