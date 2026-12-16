import { CATEGORIES, type Category, type Recipe } from "./types.js";

type RecipeFromServer = Omit<Recipe, "id"> & { id: string | number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && CATEGORIES.some((category) => category === value);
}

export function isNumberInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function isRecipeFromServer(value: unknown): value is RecipeFromServer {
  if (!isRecord(value)) return false;

  return (
    (typeof value.id === "string" || typeof value.id === "number") &&
    typeof value.title === "string" &&
    value.title.trim().length > 0 &&
    isCategory(value.category) &&
    isNumberInRange(value.servings, 1, 30) &&
    isNumberInRange(value.cookingTime, 1, 600) &&
    Array.isArray(value.ingredients) &&
    value.ingredients.every((item: unknown) => typeof item === "string") &&
    typeof value.instructions === "string" &&
    typeof value.favorite === "boolean"
  );
}

export function isRecipe(value: unknown): value is Recipe {
  return isRecipeFromServer(value) && typeof value.id === "string";
}

export function parseRecipe(value: unknown): Recipe {
  if (!isRecipeFromServer(value)) {
    throw new Error("Сервер вернул данные неожиданного формата.");
  }

  return { ...value, id: String(value.id) };
}

export function parseRecipes(value: unknown): Recipe[] {
  if (!Array.isArray(value)) {
    throw new Error("Сервер вернул данные неожиданного формата: ожидался список рецептов.");
  }
  return value.map(parseRecipe);
}
