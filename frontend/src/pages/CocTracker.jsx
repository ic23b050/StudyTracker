import useCocPlayers from "@/hooks/useCocPlayers";
import usePlayerSearch from "@/hooks/usePlayerSearch";
import PlayerCard from "@/components/coc/PlayerCard";
import PlayerSearch from "@/components/coc/PlayerSearch";
import { useLanguage } from "@/i18n/useLanguage.js";

function CocTracker() {
  const { t } = useLanguage();
  const { players, addPlayer, removePlayer } = useCocPlayers();

  const { playerTag, setPlayerTag, loading, error, handleSearch } =
    usePlayerSearch(addPlayer);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {t("clash.title")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("clash.description")}
        </p>
      </div>

      <PlayerSearch
        playerTag={playerTag}
        setPlayerTag={setPlayerTag}
        loading={loading}
        onSearch={handleSearch}
      />

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {t(error)}
        </p>
      )}

      {players.length === 0 && !loading && !error && (
        <p className="text-sm text-muted-foreground">{t("clash.empty")}</p>
      )}

      {players.map((player) => (
        <PlayerCard
          key={player.tag}
          player={player}
          onRemove={() => removePlayer(player.tag)}
        />
      ))}
    </div>
  );
}

export default CocTracker;
