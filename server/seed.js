
import * as fs from "node:fs/promises";
import { pool } from "./db.js";

const file = new URL("../db.json", import.meta.url);

try {
  const source = JSON.parse(
    await fs.readFile(file, "utf8")
  );

  const recipes = Array.isArray(source.recipes)
    ? source.recipes
    : [];

  for (const recipe of recipes) {
    await pool.execute(
      `INSERT IGNORE INTO recipes
       (id, title, category, servings, cookingTime,
        ingredients, instructions, favorite)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(recipe.id),
        recipe.title,
        recipe.category,
        recipe.servings,
        recipe.cookingTime,
        JSON.stringify(recipe.ingredients),
        recipe.instructions,
        Boolean(recipe.favorite)
      ]
    );
  }

  console.log(`Импортировано рецептов: ${recipes.length}`);
} catch (error) {
  console.error("Ошибка импорта рецептов:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
