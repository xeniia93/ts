import { describe, it, expect } from "vitest";
import { paginate, filterRecipes } from "../../src/recipes";

describe("paginate", () => {
  it("возвращает элементы второй страницы", () => {
    const items = ["A", "B", "C", "D", "E"];
    const result = paginate(items, 2, 2);
    expect(result).toEqual(["C", "D"]);
  });

it("возвращает пустой массив за пределами списка", () => {
    expect(paginate(["A"], 3, 2)).toEqual([]);
  });
});
it("возвращает первую страницу", () => {
  expect(paginate([1, 2, 3], 1, 2)).toEqual([1, 2]);
});

it("возвращает последнюю неполную страницу", () => {
  expect(paginate([1, 2, 3], 2, 2)).toEqual([3]);
});

it("работает с пустым массивом", () => {
  expect(paginate([], 1, 2)).toEqual([]);
});

describe("filterRecipes", () => {
  it("ищет без учёта регистра", () => {
    const recipes = [
      { title: "Сырники", category: "Десерты" },
      { title: "Борщ", category: "Супы" },
      { title: "Печенье с шоколадом", category: "Десерты" }
    ];

    const result = filterRecipes(recipes, {
      query: "СЫРНИКИ",
      category: "Все"
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Сырники");
  });
});
