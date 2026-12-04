import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/i18n/useLanguage.js";

function PlayerSearch({ playerTag, setPlayerTag, loading, onSearch }) {
  const { t } = useLanguage();

  return (
    <form onSubmit={onSearch} className="flex flex-col gap-3 sm:flex-row">
      <Input
        value={playerTag}
        onChange={(event) => setPlayerTag(event.target.value)}
        aria-label={t("clash.search.tag")}
        placeholder={t("clash.search.placeholder", { exampleTag: "#PRLJ08UUC" })}
        disabled={loading}
      />

      <Button type="submit" disabled={loading}>
        {t(loading ? "clash.search.loading" : "clash.search.submit")}
      </Button>
      <span role="status" className="sr-only">{loading ? t("clash.search.loading") : ""}</span>
    </form>
  );
}

export default PlayerSearch;
