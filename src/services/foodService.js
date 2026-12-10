import api from "./api";

export async function getFoods() {
  const { data } = await api.get("/foods");
  return Array.isArray(data) ? data : [];
}

export async function searchFoods(term) {
  const { data } = await api.get(`/foods/${encodeURIComponent(term)}`);
  return Array.isArray(data) ? data : [];
}

export async function addFood(food) {
  const { data } = await api.post("/addnewFood", food);
  return data;
}

export async function getUsers() {
  const { data } = await api.get("/users");
  return Array.isArray(data) ? data : [];
}
