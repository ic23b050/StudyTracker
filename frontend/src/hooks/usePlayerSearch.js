import { useState } from "react";
import { searchPlayer } from "../services/cocService.js";

const unavailableMessage =
  "Player lookup is temporarily unavailable. Please try again.";
const lookupMessages = new Map([
  ["INVALID_REQUEST", "Enter a valid player tag."],
  ["PLAYER_NOT_FOUND", "No player found for that tag."],
  ["CLASH_API_UNAVAILABLE", unavailableMessage],
  ["CLASH_API_RATE_LIMITED", "Player lookup is busy. Please try again later."],
  ["CLASH_API_TIMEOUT", "Player lookup timed out. Please try again."],
  ["CLASH_API_INVALID_RESPONSE", unavailableMessage],
  ["RATE_LIMIT_EXCEEDED", "Too many player lookups. Please try again later."],
]);

export function playerLookupErrorMessage(error) {
  return lookupMessages.get(error?.response?.data?.code) ?? unavailableMessage;
}

function usePlayerSearch(addPlayer) {
  const [playerTag, setPlayerTag] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  function handleTagChange(value) {
    setPlayerTag(value);
    if (error) setError("");
  }

  async function handleSearch(event) {
    event.preventDefault();

    if (!playerTag.trim()) {
      setError("Please enter a player tag.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const normalizedTag = playerTag.trim().toUpperCase();
      const result = await searchPlayer(normalizedTag);

      addPlayer(result);
      setPlayerTag("");
    } catch (error) {
      setError(playerLookupErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return {
    playerTag,
    setPlayerTag: handleTagChange,
    loading,
    error,
    handleSearch,
  };
}

export default usePlayerSearch;
