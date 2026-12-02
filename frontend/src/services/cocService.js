import API from "./api";

export async function searchPlayer(playerTag) {
  const response = await API.get(`/players/${encodeURIComponent(playerTag)}`);

  return response.data;
}
