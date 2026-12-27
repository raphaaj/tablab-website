/** Picks up to `count` different indexes of a list with `length` items, in random order. */
export function pickRandomIndexes(length: number, count: number): number[] {
  const indexes = new Set<number>();

  while (indexes.size < Math.min(count, length)) {
    indexes.add(Math.floor(Math.random() * length));
  }

  return [...indexes];
}
