/** Picks up to `count` different indexes of a list with `length` items, in random order. */
export function pickRandomIndexes(listLength: number, maxCount: number): number[] {
  const indexes = new Set<number>();

  while (indexes.size < Math.min(maxCount, listLength)) {
    indexes.add(Math.floor(Math.random() * listLength));
  }

  return [...indexes];
}
