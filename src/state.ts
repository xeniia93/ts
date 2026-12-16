import type { LoadState } from "./types.js";

export function assertNever(value: never): never {
  throw new Error(`Необработанное состояние: ${JSON.stringify(value)}`);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Произошла неизвестная ошибка.";
}

export type AppLoadState = LoadState;
