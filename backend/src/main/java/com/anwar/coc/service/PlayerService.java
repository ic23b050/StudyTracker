package com.anwar.coc.service;

import com.anwar.coc.client.ClashApiClient;
import com.anwar.coc.entity.Player;
import com.anwar.coc.repository.PlayerRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

@Service
@AllArgsConstructor
public class PlayerService {

  private final ClashApiClient clashApiClient;
  private final PlayerRepository playerRepository;

  public JsonNode getPlayer(String playerTag) {
    String formattedTag = playerTag.startsWith("#") ? playerTag : "#" + playerTag;

    return clashApiClient.getPlayer(formattedTag);
  }

  public Player getPlayerData(String playerTag) {
    JsonNode playerJson = getPlayer(playerTag);

    String tag = playerJson.get("tag").stringValue();

    Player player = playerRepository.findById(tag).orElseGet(Player::new);

    player.setTag(tag);
    player.setPlayerName(playerJson.get("name").stringValue());
    player.setTownHallLevel(playerJson.get("townHallLevel").asInt());
    player.setExpLevel(playerJson.get("expLevel").asInt());
    player.setTrophies(playerJson.get("trophies").asInt());
    player.setBestTrophies(playerJson.get("bestTrophies").asInt());
    player.setWarStars(playerJson.get("warStars").asInt());
    player.setAttackWins(playerJson.get("attackWins").asInt());
    player.setDefenseWins(playerJson.get("defenseWins").asInt());
    player.setBuilderHallLevel(playerJson.get("builderHallLevel").asInt());
    player.setBuilderBaseTrophies(playerJson.get("builderBaseTrophies").asInt());
    player.setBestBuilderBaseTrophies(playerJson.get("bestBuilderBaseTrophies").asInt());

    player.setWarPreference(
        playerJson.hasNonNull("warPreference")
            ? playerJson.get("warPreference").stringValue()
            : null);

    player.setDonations(playerJson.get("donations").asInt());
    player.setDonationsReceived(playerJson.get("donationsReceived").asInt());

    player.setClanCapitalContributions(
        playerJson.hasNonNull("clanCapitalContributions")
            ? playerJson.get("clanCapitalContributions").asLong()
            : null);

    return playerRepository.save(player);
  }
}
