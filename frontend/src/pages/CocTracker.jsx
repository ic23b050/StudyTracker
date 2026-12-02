import useCocPlayers from "@/hooks/useCocPlayers";
import usePlayerSearch from "@/hooks/usePlayerSearch";
import PlayerCard from "@/components/coc/PlayerCard";
import PlayerSearch from "@/components/coc/PlayerSearch";

function CocTracker() {
  const { players, addPlayer, removePlayer } = useCocPlayers();

  const { playerTag, setPlayerTag, loading, error, handleSearch } =
    usePlayerSearch(addPlayer);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Clash of Clans Tracker
        </h2>
        <p className="text-sm text-muted-foreground">
          Search for a player using their Clash of Clans tag.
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
          {error}
        </p>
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
