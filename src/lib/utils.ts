export { cn } from "cn";

/**
 * Radix `onValueChange` hands over a plain string. This passes it on only when it
 * is one of `options`, so a single ToggleGroup's "" (its pressed item clicked
 * again) and any other value are ignored.
 */
export function whenOneOf<T extends string>(
  options: readonly T[],
  set: (value: T) => void,
) {
  return (value: string) => {
    const found = options.find((option) => option === value);
    if (found !== undefined) set(found);
  };
}
