package com.anwar.coc.service;

import static com.anwar.coc.ClashLookupException.Failure.CLASH_API_INVALID_RESPONSE;

import com.anwar.coc.ClashLookupException;
import com.anwar.coc.client.ClashApiClient;
import com.anwar.coc.entity.Player;
import com.anwar.coc.repository.PlayerRepository;
import com.anwar.exception.InvalidRequestException;
import java.util.Locale;
import java.util.regex.Pattern;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

@Service
@AllArgsConstructor
public class PlayerService {

  private static final Pattern PLAYER_TAG = Pattern.compile("#?[A-Za-z0-9]+");
  private static final int PLAYER_TEXT_COLUMN_LENGTH = 255;

  private final ClashApiClient clashApiClient;
  private final PlayerRepository playerRepository;

  public Player getPlayerData(String playerTag) {
    String tag = normalizeTag(playerTag);
    JsonNode json = clashApiClient.getPlayer(tag);
    if (json == null || !json.isObject() || !tag.equals(requiredText(json, "tag"))) {
      throw new ClashLookupException(CLASH_API_INVALID_RESPONSE);
    }

    Player player = new Player();
    player.setTag(tag);
    player.setPlayerName(requiredText(json, "name"));
    player.setTownHallLevel(requiredInt(json, "townHallLevel", 1));
    player.setExpLevel(requiredInt(json, "expLevel", 1));
    player.setTrophies(requiredInt(json, "trophies", 0));
    player.setBestTrophies(requiredInt(json, "bestTrophies", 0));
    player.setWarStars(requiredInt(json, "warStars", 0));
    player.setAttackWins(requiredInt(json, "attackWins", 0));
    player.setDefenseWins(requiredInt(json, "defenseWins", 0));
    player.setBuilderHallLevel(optionalInt(json, "builderHallLevel"));
    player.setBuilderBaseTrophies(optionalInt(json, "builderBaseTrophies"));
    player.setBestBuilderBaseTrophies(optionalInt(json, "bestBuilderBaseTrophies"));
    player.setWarPreference(optionalWarPreference(json));
    player.setDonations(requiredInt(json, "donations", 0));
    player.setDonationsReceived(requiredInt(json, "donationsReceived", 0));
    player.setClanCapitalContributions(optionalCapitalContributions(json));

    return playerRepository.save(player);
  }

  private static String normalizeTag(String tag) {
    String trimmed = tag.strip();
    if (!PLAYER_TAG.matcher(trimmed).matches()) {
      throw new InvalidRequestException("Enter a valid player tag.");
    }
    String normalized = trimmed.toUpperCase(Locale.ROOT).replace('O', '0');
    return normalized.startsWith("#") ? normalized : "#" + normalized;
  }

  private static String requiredText(JsonNode json, String field) {
    JsonNode node = json.path(field);
    if (!node.isString()) {
      throw new ClashLookupException(CLASH_API_INVALID_RESPONSE);
    }
    String value = node.stringValue();
    if (value.isBlank()
        || value.indexOf('\0') >= 0
        || value.codePointCount(0, value.length()) > PLAYER_TEXT_COLUMN_LENGTH) {
      throw new ClashLookupException(CLASH_API_INVALID_RESPONSE);
    }
    return value;
  }

  private static int requiredInt(JsonNode json, String field, int minimum) {
    JsonNode node = json.path(field);
    if (!node.isIntegralNumber() || !node.canConvertToInt() || node.intValue() < minimum) {
      throw new ClashLookupException(CLASH_API_INVALID_RESPONSE);
    }
    return node.intValue();
  }

  private static Integer optionalInt(JsonNode json, String field) {
    return json.hasNonNull(field) ? requiredInt(json, field, 0) : null;
  }

  private static String optionalWarPreference(JsonNode json) {
    if (!json.hasNonNull("warPreference")) {
      return null;
    }
    String preference = requiredText(json, "warPreference");
    if (!preference.equals("in") && !preference.equals("out")) {
      throw new ClashLookupException(CLASH_API_INVALID_RESPONSE);
    }
    return preference;
  }

  private static Long optionalCapitalContributions(JsonNode json) {
    if (!json.hasNonNull("clanCapitalContributions")) {
      return null;
    }
    JsonNode node = json.get("clanCapitalContributions");
    if (!node.isIntegralNumber() || !node.canConvertToLong() || node.longValue() < 0) {
      throw new ClashLookupException(CLASH_API_INVALID_RESPONSE);
    }
    return node.longValue();
  }
}
