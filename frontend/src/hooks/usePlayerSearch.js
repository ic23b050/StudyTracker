import { useState } from "react";
import { searchPlayer } from "../services/cocService";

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
      setError(
        error.response?.data?.message ||
          "Unable to find player. Please check the tag and try again.",
      );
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
