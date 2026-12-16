import type { Recipe } from "./types.js";

// Возвращает значение того же типа, которое было передано.
export function identity<T>(value: T): T {
  return value;
}

// K может быть только ключом объекта T; результат зависит от выбранного ключа.
export function getProperty<T, K extends keyof T>(object: T, key: K): T[K] {
  return object[key];
}

export type Pair<T, U> = {
  first: T;
  second: U;
};

export type ApiResult<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E };

// Обновляет элементы любого массива, не зная заранее его модель.
export function updateById<T, Id>(
  items: T[],
  id: Id,
  getId: (item: T) => Id,
  update: (item: T) => T
): T[] {
  return items.map((item) => getId(item) === id ? update(item) : item);
}

// Группирует произвольные элементы по строковому ключу.
export function groupBy<T>(
  items: T[],
  getKey: (item: T) => string
): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((groups, item) => {
    const key = getKey(item);
    (groups[key] ??= []).push(item);
    return groups;
  }, {});
}

// Практическое применение generic-функции к модели Recipe.
export function groupRecipesByCategory(recipes: Recipe[]): Record<string, Recipe[]> {
  return groupBy(recipes, (recipe) => recipe.category);
}

export function getRecipeTitle(recipe: Recipe): string {
  return getProperty(recipe, "title");
}
