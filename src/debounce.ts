export type DebouncedFunction<Args extends unknown[]> =
  ((...args: Args) => void) & { cancel: () => void };

export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delayMs: number
): DebouncedFunction<Args> {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const debounced = (...args: Args): void => {
    if (timerId !== undefined) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = undefined;
      fn(...args);
    }, delayMs);
  };

  return Object.assign(debounced, {
    cancel(): void {
      if (timerId !== undefined) clearTimeout(timerId);
      timerId = undefined;
    }
  });
}
