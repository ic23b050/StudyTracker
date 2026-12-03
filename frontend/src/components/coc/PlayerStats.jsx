import {
  Trophy,
  Star,
  Shield,
  Swords,
  Gift,
  Users,
  Castle,
} from "lucide-react";

import Stat from "./Stat";

function PlayerStats({ player }) {
  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 font-semibold">Home Village</h4>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label="Town Hall" value={player.townHallLevel} icon={Castle} />
          <Stat label="Experience" value={player.expLevel} icon={Star} />
          <Stat label="Trophies" value={player.trophies} icon={Trophy} />
          <Stat
            label="Best Trophies"
            value={player.bestTrophies}
            icon={Trophy}
          />
          <Stat label="War Stars" value={player.warStars} icon={Shield} />
          <Stat
            label="War Preference"
            value={player.warPreference}
            icon={Swords}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 font-semibold">Builder Base</h4>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat
            label="Builder Hall"
            value={player.builderHallLevel}
            icon={Castle}
          />
          <Stat
            label="Trophies"
            value={player.builderBaseTrophies}
            icon={Trophy}
          />
          <Stat
            label="Best Trophies"
            value={player.bestBuilderBaseTrophies}
            icon={Trophy}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 font-semibold">Combat & Donations</h4>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label="Attack Wins" value={player.attackWins} icon={Swords} />
          <Stat label="Defense Wins" value={player.defenseWins} icon={Shield} />
          <Stat label="Donations" value={player.donations} icon={Gift} />
          <Stat
            label="Donations Received"
            value={player.donationsReceived}
            icon={Gift}
          />
          <Stat
            label="Capital Contributions"
            value={player.clanCapitalContributions}
            icon={Users}
          />
        </div>
      </div>
    </div>
  );
}

export default PlayerStats;
