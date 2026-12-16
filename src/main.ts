
import type {
  Category,
  LoadState,
  Recipe,
  RecipeDraft,
  RecipeFilter,
  RecipeSortKey
} from "./types.js";

import { isCategory, isNumberInRange } from "./parse.js";

import {
  fetchRecipes,
  createRecipeOnServer,
  setFavoriteOnServer,
  deleteRecipeOnServer,
  updateRecipeOnServer
} from "./api.js";

import {
  createRecipe,
  filterRecipes,
  sortRecipes,
  paginate
} from "./recipes.js";

import { assertNever, errorMessage } from "./state.js";
import { debounce } from "./debounce.js";
import { withRetry } from "./retry.js";

import {
  addRecentRecipe,
  getRecentRecipes
} from "./recent.js";

import {
  searchInput,
  categoryFilter,
  favoritesOnly,
  sortKey,
  sortDirection,
  clearFiltersButton,
  recipeForm,
  recipeTitleInput,
  recipeCategoryInput,
  recipeServingsInput,
  recipeTimeInput,
  recipeIngredientsInput,
  recipeInstructionsInput,
  formMessage,
  editSection,
  editRecipeForm,
  editRecipeId,
  editTitleInput,
  editCategoryInput,
  editServingsInput,
  editTimeInput,
  editIngredientsInput,
  editInstructionsInput,
  editMessage,
  cancelEditButton,
  recipeList,
  resultsCount,
  loadMessage,
  retryButton,
  renderRecipes,
  pagination,
  prevPageButton,
  nextPageButton,
  pageInfo,
  recentRecipesContainer,
  renderRecentRecipes
} from "./ui.js";

import { initAuth } from "./auth.js";


let state: LoadState = { status: "loading" };
let currentQuery = "";
let activeSearchController: AbortController | null = null;
let requestVersion = 0;

let currentPage = 1;
const PAGE_SIZE = 6;

let editFormDirty = false;


function getRecipes(): Recipe[] {
  return state.status === "success" ? state.recipes : [];
}


function getFilter(): RecipeFilter {
  const categoryValue = categoryFilter.value;

  const category: Category | "Все" =
    categoryValue === "Все" || isCategory(categoryValue)
      ? categoryValue
      : "Все";

  return {
    query: currentQuery,
    category,
    favoritesOnly: favoritesOnly.checked
  };
}


function getSortKey(): RecipeSortKey {
  const value = sortKey.value;

  return value === "servings" || value === "cookingTime"
    ? value
    : "title";
}


function render(): void {
  retryButton.hidden = state.status !== "error";

  switch (state.status) {
    case "loading": {
      loadMessage.hidden = false;
      loadMessage.className = "load-message";
      loadMessage.textContent = "Загружаем рецепты…";

      recipeList.replaceChildren();
      resultsCount.textContent = "";
      pagination.hidden = true;

      return;
    }

    case "error": {
      loadMessage.hidden = false;
      loadMessage.className = "load-message error";
      loadMessage.textContent = state.message;

      recipeList.replaceChildren();
      resultsCount.textContent = "";
      pagination.hidden = true;

      return;
    }

    case "success": {
      loadMessage.hidden = true;

      const filtered = filterRecipes(
        state.recipes,
        getFilter()
      );

      const sorted = sortRecipes(
        filtered,
        getSortKey(),
        sortDirection.value === "desc" ? "desc" : "asc"
      );

      const totalPages = Math.max(
        1,
        Math.ceil(sorted.length / PAGE_SIZE)
      );

      currentPage = Math.min(currentPage, totalPages);

      const visibleRecipes = paginate(
        sorted,
        currentPage,
        PAGE_SIZE
      );

      renderRecipes(visibleRecipes);

      pagination.hidden = sorted.length <= PAGE_SIZE;

      pageInfo.textContent =
        `Страница ${currentPage} из ${totalPages}`;

      prevPageButton.disabled = currentPage === 1;
      nextPageButton.disabled = currentPage === totalPages;

      renderRecentRecipes(
        getRecentRecipes(state.recipes)
      );

      return;
    }

    default:
      return assertNever(state);
  }
}


function replaceRecipe(updated: Recipe): void {
  if (state.status !== "success") return;

  state = {
    status: "success",
    recipes: state.recipes.map((recipe) =>
      recipe.id === updated.id ? updated : recipe
    )
  };

  render();
}


async function loadInitialRecipes(): Promise<void> {
  activeSearchController?.abort();
  activeSearchController = null;

  const version = ++requestVersion;

  state = { status: "loading" };
  render();

  try {
    const recipes = await withRetry(
      () => fetchRecipes(),
      3,
      1000
    );

    if (version !== requestVersion) return;

    state = {
      status: "success",
      recipes
    };

  } catch (error: unknown) {
    if (version !== requestVersion) return;

    state = {
      status: "error",
      message: errorMessage(error)
    };
  }

  if (version === requestVersion) {
    render();
  }
}


async function searchOnServer(query: string): Promise<void> {
  activeSearchController?.abort();

  const controller = new AbortController();
  activeSearchController = controller;

  const version = ++requestVersion;

  currentQuery = query;

  state = { status: "loading" };
  render();

  try {
    const recipes = await fetchRecipes(
      query,
      controller.signal
    );

    if (
      controller.signal.aborted ||
      version !== requestVersion
    ) {
      return;
    }

    state = {
      status: "success",
      recipes
    };

  } catch (error: unknown) {
    if (
      error instanceof DOMException &&
      error.name === "AbortError"
    ) {
      return;
    }

    if (version !== requestVersion) return;

    state = {
      status: "error",
      message: errorMessage(error)
    };

  } finally {
    if (activeSearchController === controller) {
      activeSearchController = null;
      render();
    }
  }
}


const debouncedSearch = debounce(
  (query: string) => {
    void searchOnServer(query);
  },
  350
);


searchInput.addEventListener("input", () => {
  currentPage = 1;
  debouncedSearch(searchInput.value);
});


categoryFilter.addEventListener("change", () => {
  currentPage = 1;
  render();
});


favoritesOnly.addEventListener("change", () => {
  currentPage = 1;
  render();
});


sortKey.addEventListener("change", () => {
  currentPage = 1;
  render();
});


sortDirection.addEventListener("change", () => {
  currentPage = 1;
  render();
});


retryButton.addEventListener("click", () => {
  if (currentQuery) {
    void searchOnServer(searchInput.value);
  } else {
    void loadInitialRecipes();
  }
});


clearFiltersButton.addEventListener("click", () => {
  debouncedSearch.cancel();

  searchInput.value = "";
  categoryFilter.value = "Все";
  favoritesOnly.checked = false;
  sortKey.value = "title";
  sortDirection.value = "asc";

  currentPage = 1;

  void searchOnServer("");
});


prevPageButton.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage -= 1;
    render();
  }
});


nextPageButton.addEventListener("click", () => {
  currentPage += 1;
  render();
});


function showRecipeDetails(id: string): void {
  const recipe = getRecipes().find(
    (item) => item.id === id
  );

  if (!recipe) return;

  addRecentRecipe(recipe.id);

  renderRecentRecipes(
    getRecentRecipes(getRecipes())
  );

  window.alert(
    `${recipe.title}\n\n` +
    `Категория: ${recipe.category}\n` +
    `Время: ${recipe.cookingTime} мин.\n` +
    `Порций: ${recipe.servings}\n\n` +
    `Ингредиенты:\n${recipe.ingredients.join("\n")}\n\n` +
    `Приготовление:\n${recipe.instructions}`
  );
}


recipeList.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;

  if (!(target instanceof HTMLElement)) return;

  const button = target.closest<HTMLButtonElement>(
    "button[data-action]"
  );

  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (!id) return;

  if (action === "details") {
    showRecipeDetails(id);
    return;
  }

  if (action === "edit") {
    const recipe = getRecipes().find(
      (item) => item.id === id
    );

    if (recipe) {
      openEditForm(recipe);
    }

    return;
  }

  if (action === "favorite") {
    void changeFavorite(id);
  } else if (action === "delete") {
    void removeRecipe(id);
  }
});


recentRecipesContainer.addEventListener(
  "click",
  (event: MouseEvent) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) return;

    const button = target.closest<HTMLButtonElement>(
      'button[data-action="details"]'
    );

    const id = button?.dataset.id;

    if (id) {
      showRecipeDetails(id);
    }
  }
);


async function changeFavorite(id: string): Promise<void> {
  const current = getRecipes().find(
    (recipe) => recipe.id === id
  );

  if (!current) return;

  try {
    const updated = await setFavoriteOnServer(
      id,
      !current.favorite
    );

    replaceRecipe(updated);

  } catch (error: unknown) {
    state = {
      status: "error",
      message: `Не удалось изменить избранное: ${errorMessage(error)}`
    };

    render();
  }
}


async function removeRecipe(id: string): Promise<void> {
  try {
    await deleteRecipeOnServer(id);

    if (state.status === "success") {
      state = {
        status: "success",
        recipes: state.recipes.filter(
          (recipe) => recipe.id !== id
        )
      };

      render();
    }

  } catch (error: unknown) {
    state = {
      status: "error",
      message: `Не удалось удалить рецепт: ${errorMessage(error)}`
    };

    render();
  }
}


function readFormValues(
  title: string,
  categoryValue: string,
  servingsValue: string,
  timeValue: string,
  ingredientsValue: string,
  instructionsValue: string
): RecipeDraft | null {
  const cleanTitle = title.trim();
  const servings = Number(servingsValue);
  const cookingTime = Number(timeValue);

  const ingredients = ingredientsValue
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const instructions = instructionsValue.trim();

  if (!cleanTitle || !instructions || ingredients.length === 0) {
    return null;
  }

  if (
    !isCategory(categoryValue) ||
    !isNumberInRange(servings, 1, 30) ||
    !isNumberInRange(cookingTime, 1, 600)
  ) {
    return null;
  }

  return {
    title: cleanTitle,
    category: categoryValue,
    servings,
    cookingTime,
    ingredients,
    instructions
  };
}


recipeForm.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();

  const draft = readFormValues(
    recipeTitleInput.value,
    recipeCategoryInput.value,
    recipeServingsInput.value,
    recipeTimeInput.value,
    recipeIngredientsInput.value,
    recipeInstructionsInput.value
  );

  if (!draft) {
    formMessage.textContent =
      "Проверьте поля: заполните текстовые поля, выберите категорию, укажите порции от 1 до 30 и время от 1 до 600 минут.";

    return;
  }

  formMessage.textContent = "Сохраняем рецепт…";

  void createRecipeOnServer(createRecipe(draft))
    .then((created) => {
      state = {
        status: "success",
        recipes: [created, ...getRecipes()]
      };

      recipeForm.reset();

      formMessage.textContent = "Рецепт добавлен.";

      currentPage = 1;
      render();
    })
    .catch((error: unknown) => {
      formMessage.textContent =
        `Не удалось сохранить рецепт: ${errorMessage(error)}`;
    });
});


function openEditForm(recipe: Recipe): void {
  editFormDirty = false;

  editRecipeId.value = recipe.id;
  editTitleInput.value = recipe.title;
  editCategoryInput.value = recipe.category;
  editServingsInput.value = String(recipe.servings);
  editTimeInput.value = String(recipe.cookingTime);
  editIngredientsInput.value = recipe.ingredients.join(", ");
  editInstructionsInput.value = recipe.instructions;

  editMessage.textContent = "";

  editSection.hidden = false;

  editSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


editRecipeForm.addEventListener("input", () => {
  editFormDirty = true;
});


function closeEditForm(): void {
  editRecipeForm.reset();
  editSection.hidden = true;
  editFormDirty = false;
}


cancelEditButton.addEventListener("click", () => {
  if (
    editFormDirty &&
    !window.confirm(
      "Отменить редактирование? Несохранённые изменения пропадут."
    )
  ) {
    return;
  }

  closeEditForm();
});


editRecipeForm.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();

  const id = editRecipeId.value;

  const draft = readFormValues(
    editTitleInput.value,
    editCategoryInput.value,
    editServingsInput.value,
    editTimeInput.value,
    editIngredientsInput.value,
    editInstructionsInput.value
  );

  if (!id || !draft) {
    editMessage.textContent =
      "Проверьте заполнение полей и допустимые значения.";

    return;
  }

  editMessage.textContent = "Сохраняем изменения…";

  void updateRecipeOnServer(id, draft)
    .then((updated) => {
      replaceRecipe(updated);

      editMessage.textContent = "Изменения сохранены.";

      editFormDirty = false;

      closeEditForm();
    })
    .catch((error: unknown) => {
      editMessage.textContent =
        `Не удалось сохранить изменения: ${errorMessage(error)}`;
    });
});


window.addEventListener(
  "beforeunload",
  (event: BeforeUnloadEvent) => {
    if (!editFormDirty) return;

    event.preventDefault();
    event.returnValue = "";
  }
);


initAuth(() => {
  void loadInitialRecipes();
});
