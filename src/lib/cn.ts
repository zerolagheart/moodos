/**
 * Lightweight className combiner (no clsx/tailwind-merge dependency needed
 * for this project's scale). Filters falsy values so conditional classes
 * read cleanly: cn('a', condition && 'b', undefined)
 */
export function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(' ');
}
