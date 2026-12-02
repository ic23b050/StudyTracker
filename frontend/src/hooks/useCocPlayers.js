import { useEffect, useState } from "react";

function useCocPlayers() {
  const [players, setPlayers] = useState(() => {
    const savedPlayers = localStorage.getItem("cocPlayers");
    return savedPlayers ? JSON.parse(savedPlayers) : [];
  });

  useEffect(() => {
    localStorage.setItem("cocPlayers", JSON.stringify(players));
  }, [players]);

  function addPlayer(player) {
    setPlayers((currentPlayers) => {
      const alreadyExists = currentPlayers.some(
        (existingPlayer) => existingPlayer.tag === player.tag,
      );

      if (alreadyExists) {
        return currentPlayers;
      }

      return [...currentPlayers, player];
    });
  }

  function removePlayer(playerTag) {
    setPlayers((currentPlayers) =>
      currentPlayers.filter((player) => player.tag !== playerTag),
    );
  }

  return {
    players,
    addPlayer,
    removePlayer,
  };
}

export default useCocPlayers;
