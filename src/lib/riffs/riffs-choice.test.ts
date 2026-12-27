import { pickRandomIndexes } from '@/lib/riffs/riffs-choice';

describe(pickRandomIndexes.name, () => {
  it('should pick different indexes, reaching all of them over many picks', () => {
    const picked = new Set<number>();

    for (let pick = 0; pick < 200; pick++) {
      const indexes = pickRandomIndexes(6, 3);

      expect(new Set(indexes).size).toBe(3);
      indexes.forEach((index) => picked.add(index));
    }

    expect([...picked].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('should pick every index when there are fewer than requested', () => {
    expect(pickRandomIndexes(2, 3).sort()).toEqual([0, 1]);
  });
});
