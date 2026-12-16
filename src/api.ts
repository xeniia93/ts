import type { NewRecipe, Recipe, RecipeUpdate } from "./types.js";
import { parseRecipe, parseRecipes } from "./parse.js";

const API_URL = "http://localhost:3001/api/recipes";

async function request(url: string, options: RequestInit = {}): Promise<unknown> {
  const response = await fetch(url, {
    ...options,
    credentials: "include"
  });

  if (!response.ok) {
    throw new Error(`Сервер вернул ошибку: ${response.status} ${response.statusText}`);
  }
  if (response.status === 204) return null;
  const data: unknown = await response.json();
  return data;
}

export async function fetchRecipes(query = "", signal?: AbortSignal): Promise<Recipe[]> {
  const params = new URLSearchParams();

  if (query.trim()) {
    params.set("search", query.trim());
  }

  const queryString = params.toString();
  const suffix = queryString ? `?${queryString}` : "";

  const data = await request(
    `${API_URL}${suffix}`,
    { signal }
  );
  return parseRecipes(data);
}

export async function createRecipeOnServer(recipe: NewRecipe): Promise<Recipe> {
  const data = await request(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(recipe)
  });
  return parseRecipe(data);
}

export async function setFavoriteOnServer(id: Recipe["id"], favorite: boolean): Promise<Recipe> {
  const data = await request(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ favorite })
  });
  return parseRecipe(data);
}

export async function updateRecipeOnServer(
  id: Recipe["id"],
  changes: RecipeUpdate
): Promise<Recipe> {
  const data = await request(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes)
  });
  return parseRecipe(data);
}

export async function deleteRecipeOnServer(id: Recipe["id"]): Promise<void> {
  await request(`${API_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export type FetchRecipesResult = Awaited<ReturnType<typeof fetchRecipes>>;
export type FetchRecipesArguments = Parameters<typeof fetchRecipes>;
