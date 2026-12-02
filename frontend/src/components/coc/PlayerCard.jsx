import PlayerCardHeader from "./PlayerCardHeader";
import PlayerStats from "./PlayerStats";

function PlayerCard({ player, onRemove }) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm space-y-6">
      <PlayerCardHeader player={player} onRemove={onRemove} />

      <PlayerStats player={player} />
    </div>
  );
}

export default PlayerCard;
