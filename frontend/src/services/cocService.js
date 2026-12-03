import API from "./api.js";

export async function searchPlayer(playerTag) {
  const response = await API.get(`/players/${encodeURIComponent(playerTag)}`);

  return response.data;
}
