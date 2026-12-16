import type {
  CategoryLabels, Recipe, RecipeDraft, RecipeFilter, RecipeSortKey
} from "./types.js";

export const CATEGORY_LABELS = {
  "Завтрак": "Утренние блюда",
  "Обед": "Основные блюда",
  "Ужин": "Вечерние блюда",
  "Десерт": "Сладкие блюда"
} satisfies CategoryLabels;

export function filterRecipes(recipes: Recipe[], filter: RecipeFilter): Recipe[] {
  const query = filter.query.trim().toLocaleLowerCase("ru");
  return recipes.filter((recipe) => {
    const matchesQuery = recipe.title.toLocaleLowerCase("ru").includes(query);
    const matchesCategory = filter.category === "Все" || recipe.category === filter.category;
    const matchesFavorite = !filter.favoritesOnly || recipe.favorite;
    return matchesQuery && matchesCategory && matchesFavorite;
  });
}

export function createRecipe(draft: RecipeDraft): Omit<Recipe, "id"> {
  return { ...draft, favorite: false };
}

export function toggleFavorite(recipes: Recipe[], id: Recipe["id"]): Recipe[] {
  return recipes.map((recipe) =>
    recipe.id === id ? { ...recipe, favorite: !recipe.favorite } : recipe
  );
}

export function deleteRecipe(recipes: Recipe[], id: Recipe["id"]): Recipe[] {
  return recipes.filter((recipe) => recipe.id !== id);
}

export function sortRecipes(
  recipes: Recipe[],
  key: RecipeSortKey,
  direction: "asc" | "desc" = "asc"
): Recipe[] {
  const multiplier = direction === "asc" ? 1 : -1;
  return [...recipes].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    if (typeof left === "number" && typeof right === "number") {
      return (left - right) * multiplier;
    }
    return String(left).localeCompare(String(right), "ru") * multiplier;
  });
}

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number
): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
