import { Button } from "@/components/ui/button";
import { formatNumber } from "@/i18n/translate.js";
import { useLanguage } from "@/i18n/useLanguage.js";
import { X } from "lucide-react";

function PlayerCardHeader({ player, onRemove }) {
  const { language, t } = useLanguage();
  const townHall = player.townHallLevel == null ? t("clash.stats.missing") : formatNumber(language, player.townHallLevel);
  const level = player.expLevel == null ? t("clash.stats.missing") : formatNumber(language, player.expLevel);
  const removeLabel = t("clash.remove", { playerName: player.playerName });

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-bold text-primary">
          {townHall}
        </div>

        <div className="min-w-0">
          <h3 className="text-xl font-bold tracking-tight wrap-anywhere">
            {player.playerName}
          </h3>
          <p className="text-sm text-muted-foreground wrap-anywhere">{player.tag}</p>
          <p className="text-xs text-muted-foreground">
            {t("clash.playerLevel", { townHall, level })}
          </p>
        </div>
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="h-auto min-h-7 max-w-full shrink-0 py-1 text-left whitespace-normal text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={onRemove}
        aria-label={removeLabel}
      >
        <X aria-hidden="true" className="h-4 w-4" />
        <span className="min-w-0 wrap-anywhere">{removeLabel}</span>
      </Button>
    </div>
  );
}

export default PlayerCardHeader;
