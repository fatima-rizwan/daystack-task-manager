export const PRIORITIES = ["high", "medium", "low"];
export const CATEGORIES = ["Personal", "Work", "Study"];

// local date as YYYY-MM-DD
export const today = () => new Date().toLocaleDateString("en-CA");

export const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.log("Save error:", e);
  }
};
