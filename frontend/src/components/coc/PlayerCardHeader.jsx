import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

function PlayerCardHeader({ player, onRemove }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-bold text-primary">
          {player.townHallLevel}
        </div>

        <div>
          <h3 className="text-xl font-bold tracking-tight">
            {player.playerName}
          </h3>
          <p className="text-sm text-muted-foreground">{player.tag}</p>
          <p className="text-xs text-muted-foreground">
            Town Hall {player.townHallLevel} · Level {player.expLevel}
          </p>
        </div>
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={onRemove}
        aria-label={`Remove ${player.playerName}`}
      >
        <X className="h-4 w-4" />
        Remove {player.playerName}
      </Button>
    </div>
  );
}

export default PlayerCardHeader;
