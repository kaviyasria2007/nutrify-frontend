import api from "./api";

export async function getUserTrack(userId, isoDate) {
  if (!userId) {
    throw new Error("Your account ID was not found in the login token.");
  }
  // Backend GET /mytrack/:id/:date splits on '-' (expects YYYY-MM-DD)
  const path = isoDate
    ? `/mytrack/${encodeURIComponent(userId)}/${encodeURIComponent(isoDate)}`
    : `/mytrack/${encodeURIComponent(userId)}`;

  const { data } = await api.get(path);
  if (Array.isArray(data)) return data;
  return data ? [data] : [];
}

export async function addTrack({ userId, foodId, date, quantity }) {
  if (!userId) {
    throw new Error("Please sign in again before logging food.");
  }
  if (!foodId) {
    throw new Error("Invalid food item selected.");
  }
  const payload = {
    userId,
    foodId,
    date,
    quantity: Number(quantity) || 1
  };
  const { data } = await api.post("/addtracks", payload);
  return data;
}
