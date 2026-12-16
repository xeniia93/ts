import type { Recipe } from "./types.js";
 
const STORAGE_KEY = "culinary-book-recent";
const MAX_RECENT = 5;
 
function readIds(): string[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
 
  try {
    const value: unknown = JSON.parse(raw);
 
    if (!Array.isArray(value) ||
        !value.every((item: unknown) => typeof item === "string")) {
      return [];
    }
 
    return value;
  } catch {
    return [];
  }
}
 
export function addRecentRecipe(id: Recipe["id"]): string[] {
  const ids = readIds().filter((savedId) => savedId !== id);
  const updated = [id, ...ids].slice(0, MAX_RECENT);
 
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
 
export function getRecentRecipes(recipes: Recipe[]): Recipe[] {
  const ids = readIds();
 
  return ids
    .map((id) => recipes.find((recipe) => recipe.id === id))
    .filter((recipe): recipe is Recipe => recipe !== undefined);
}
