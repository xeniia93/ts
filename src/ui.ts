import type { Recipe, RecipeSortKey } from "./types.js";
import { CATEGORY_LABELS } from "./recipes.js";

function requireElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Не найден обязательный элемент страницы: ${selector}`);
  return element;
}

export const searchInput = requireElement<HTMLInputElement>("#search");
export const categoryFilter = requireElement<HTMLSelectElement>("#category-filter");
export const favoritesOnly = requireElement<HTMLInputElement>("#favorites-only");
export const sortKey = requireElement<HTMLSelectElement>("#sort-key");
export const sortDirection = requireElement<HTMLSelectElement>("#sort-direction");
export const clearFiltersButton = requireElement<HTMLButtonElement>("#clear-filters");

export const recipeForm = requireElement<HTMLFormElement>("#recipe-form");
export const recipeTitleInput = requireElement<HTMLInputElement>("#recipe-title");
export const recipeCategoryInput = requireElement<HTMLSelectElement>("#recipe-category");
export const recipeServingsInput = requireElement<HTMLInputElement>("#recipe-servings");
export const recipeTimeInput = requireElement<HTMLInputElement>("#recipe-time");
export const recipeIngredientsInput = requireElement<HTMLTextAreaElement>("#recipe-ingredients");
export const recipeInstructionsInput = requireElement<HTMLTextAreaElement>("#recipe-instructions");
export const formMessage = requireElement<HTMLParagraphElement>("#form-message");

export const editSection = requireElement<HTMLElement>("#edit-section");
export const editRecipeForm = requireElement<HTMLFormElement>("#edit-recipe-form");
export const editRecipeId = requireElement<HTMLInputElement>("#edit-recipe-id");
export const editTitleInput = requireElement<HTMLInputElement>("#edit-recipe-title");
export const editCategoryInput = requireElement<HTMLSelectElement>("#edit-recipe-category");
export const editServingsInput = requireElement<HTMLInputElement>("#edit-recipe-servings");
export const editTimeInput = requireElement<HTMLInputElement>("#edit-recipe-time");
export const editIngredientsInput = requireElement<HTMLTextAreaElement>("#edit-recipe-ingredients");
export const editInstructionsInput = requireElement<HTMLTextAreaElement>("#edit-recipe-instructions");
export const editMessage = requireElement<HTMLParagraphElement>("#edit-message");
export const cancelEditButton = requireElement<HTMLButtonElement>("#cancel-edit");

export const recipeList = requireElement<HTMLDivElement>("#recipe-list");
export const resultsCount = requireElement<HTMLParagraphElement>("#results-count");
export const loadMessage = requireElement<HTMLParagraphElement>("#load-message");
export const retryButton = requireElement<HTMLButtonElement>("#retry-button");

export const pagination = requireElement<HTMLDivElement>("#pagination");
export const prevPageButton =
  requireElement<HTMLButtonElement>("#prev-page");
export const nextPageButton =
  requireElement<HTMLButtonElement>("#next-page");
export const pageInfo =
  requireElement<HTMLSpanElement>("#page-info");

export const recentRecipesContainer =
  requireElement<HTMLDivElement>("#recent-recipes");


export function renderRecentRecipes(recipes: Recipe[]): void {
  recentRecipesContainer.replaceChildren();

  if (recipes.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Вы пока не открывали рецепты.";
    recentRecipesContainer.append(message);
    return;
  }

  for (const recipe of recipes) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = "details";
    button.dataset.id = recipe.id;
    button.textContent = recipe.title;
    recentRecipesContainer.append(button);
  }
}


export function renderRecipes(recipes: Recipe[]): void {
  recipeList.replaceChildren();
  resultsCount.textContent = `Найдено рецептов: ${recipes.length}`;

  if (recipes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Ничего не найдено. Измените условия поиска.";
    recipeList.append(empty);
    return;
  }

  for (const recipe of recipes) {
    const card = document.createElement("article");
    card.className = "recipe-card";

    const title = document.createElement("h3");
    title.textContent = recipe.title;

    const meta = document.createElement("p");
    meta.className = "recipe-meta";
    meta.textContent = `${CATEGORY_LABELS[recipe.category]} · ${recipe.cookingTime} мин. · ${recipe.servings} порц.`;

    const ingredientsLabel = document.createElement("p");
    ingredientsLabel.className = "recipe-label";
    ingredientsLabel.textContent = "Ингредиенты";
    const ingredients = document.createElement("p");
    ingredients.textContent = recipe.ingredients.join(", ");

    const instructionsLabel = document.createElement("p");
    instructionsLabel.className = "recipe-label";
    instructionsLabel.textContent = "Приготовление";
    const instructions = document.createElement("p");
    instructions.textContent = recipe.instructions;

    const actions = document.createElement("div");
    actions.className = "recipe-actions";

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.dataset.action = "favorite";
    favoriteButton.dataset.id = recipe.id;
    favoriteButton.textContent = recipe.favorite ? "★ В избранном" : "☆ В избранное";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.dataset.action = "details";
    detailsButton.dataset.id = recipe.id;
    detailsButton.textContent = "Подробнее";


    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = recipe.id;
    editButton.textContent = "Редактировать";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = recipe.id;
    deleteButton.textContent = "Удалить";

    actions.append(favoriteButton, detailsButton, editButton, deleteButton);
    card.append(title, meta, ingredientsLabel, ingredients, instructionsLabel, instructions, actions);
    recipeList.append(card);
  }
}
