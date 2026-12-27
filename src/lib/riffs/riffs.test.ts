import { compileRiffs, RIFFS_INSTRUCTIONS } from '@/lib/riffs/riffs';

describe(compileRiffs.name, () => {
  it('should compile each riff to a single block', async () => {
    const riffs = await compileRiffs(RIFFS_INSTRUCTIONS);

    expect(riffs.map((blocks) => blocks.length)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it('should fail when a riff does not compile', async () => {
    await expect(compileRiffs(['1-0', 'merge { 1-0 9-0 }'])).rejects.toThrow('merge { 1-0 9-0 }');
  });
});
