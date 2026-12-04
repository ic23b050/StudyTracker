import {
  Trophy,
  Star,
  Shield,
  Swords,
  Gift,
  Users,
  Castle,
} from "lucide-react";

import { warPreferenceKey } from "@/i18n/trackerLabels.js";
import { useLanguage } from "@/i18n/useLanguage.js";
import Stat from "./Stat";

function PlayerStats({ player }) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 font-semibold">{t("clash.groups.homeVillage")}</h4>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label={t("clash.stats.townHall")} value={player.townHallLevel} icon={Castle} />
          <Stat label={t("clash.stats.experience")} value={player.expLevel} icon={Star} />
          <Stat label={t("clash.stats.trophies")} value={player.trophies} icon={Trophy} />
          <Stat
            label={t("clash.stats.bestTrophies")}
            value={player.bestTrophies}
            icon={Trophy}
          />
          <Stat label={t("clash.stats.warStars")} value={player.warStars} icon={Shield} />
          <Stat
            label={t("clash.stats.warPreference")}
            value={t(warPreferenceKey(player.warPreference))}
            icon={Swords}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 font-semibold">{t("clash.groups.builderBase")}</h4>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat
            label={t("clash.stats.builderHall")}
            value={player.builderHallLevel}
            icon={Castle}
          />
          <Stat
            label={t("clash.stats.trophies")}
            value={player.builderBaseTrophies}
            icon={Trophy}
          />
          <Stat
            label={t("clash.stats.bestTrophies")}
            value={player.bestBuilderBaseTrophies}
            icon={Trophy}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 font-semibold">{t("clash.groups.combatAndDonations")}</h4>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label={t("clash.stats.attackWins")} value={player.attackWins} icon={Swords} />
          <Stat label={t("clash.stats.defenseWins")} value={player.defenseWins} icon={Shield} />
          <Stat label={t("clash.stats.donations")} value={player.donations} icon={Gift} />
          <Stat
            label={t("clash.stats.donationsReceived")}
            value={player.donationsReceived}
            icon={Gift}
          />
          <Stat
            label={t("clash.stats.capitalContributions")}
            value={player.clanCapitalContributions}
            icon={Users}
          />
        </div>
      </div>
    </div>
  );
}

export default PlayerStats;
