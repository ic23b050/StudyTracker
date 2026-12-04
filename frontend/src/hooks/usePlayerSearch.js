import { useState } from "react";
import { playerLookupErrorKey } from "../i18n/errorKeys.js";
import { searchPlayer } from "../services/cocService.js";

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
      setError("clash.errors.emptyTag");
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
      setError(playerLookupErrorKey(error));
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
