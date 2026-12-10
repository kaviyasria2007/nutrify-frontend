/**
 * Formats a Date into local YYYY-MM-DD (avoids UTC timezone off-by-one errors).
 */
export function toIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Converts a YYYY-MM-DD string or Date into the backend's unpadded D/M/YYYY string
 * expected by trackSchema (`date` field) and matched by GET /mytrack/:id/:date.
 */
export function toBackendTrackDate(input = new Date()) {
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [year, month, day] = input.split("-");
    return `${Number(day)}/${Number(month)}/${year}`;
  }
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    const now = new Date();
    return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
  }
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

/**
 * Converts a backend D/M/YYYY date string to YYYY-MM-DD for sorting/grouping.
 */
export function backendDateToIso(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "";
  const parts = dateStr.split("/");
  if (parts.length !== 3) return "";
  const [day, month, year] = parts;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

export function greetingName(user) {
  if (user?.name) return user.name;
  if (user?.email) {
    const prefix = user.email.split("@")[0];
    return prefix.charAt(0).toUpperCase() + prefix.slice(1);
  }
  return "there";
}

export function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function round1(value) {
  return Math.round(number(value) * 10) / 10;
}

export function calcTrackMacros(items = []) {
  return items.reduce(
    (acc, item) => {
      const food = item?.foodId && typeof item.foodId === "object" ? item.foodId : item || {};
      const qty = number(item?.quantity) || 1;
      acc.calories += number(food.calories) * qty;
      acc.protein += number(food.protein) * qty;
      acc.carbs += number(food.carbs) * qty;
      acc.fats += number(food.fats) * qty;
      acc.fiber += number(food.fiber) * qty;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
  );
}

export function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function shiftIsoDate(isoDate, deltaDays) {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return toIsoDate();
  base.setDate(base.getDate() + deltaDays);
  return toIsoDate(base);
}

