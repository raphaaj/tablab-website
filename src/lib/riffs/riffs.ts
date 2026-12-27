import {
  compileTablature,
  isSuccessfulTablatureCompilationResult,
} from '@/lib/tablature-compiler/tablature-compiler';

const RIFFS_COMPILATION_OPTIONS = {
  initialSpacing: 3,
  numberOfStrings: 6,
  rowsLength: 68,
  locale: null,
};

export const RIFFS_INSTRUCTIONS: string[] = [
  `
  header (Black Sabbath - Paranoid Riff)
  repeat(3) { merge{ 6-12 5-12h14 } }
  5-12 spacing(2) 5-14 4-12 4-14 5-12 5-14 4-12 5-14
  spacing(3) footer(x4)
  `,
  `
  header (Black Sabbath - Iron Man Riff)
  merge { 6-7 5-9 } spacing(4) merge { 6-10 5-12 }
  merge { 6-10 5-12 } spacing (2) repeat(2) { merge { 6-12 5-14 } } 
  repeat(3) { merge { 6-15/14 5-17/16 } }
  merge { 6-10 5-12 } merge { 6-10/12 5-12/14 } merge { 6-12 5-14 }
  `,
  `
  header (AC/DC - Back In Black Riff)
  merge { 6-0 5-2 }
  merge { 4-0 3-2 2-3 } spacing(1) repeat(2) { merge { 4-0 3-2 2-3 } } spacing(4)
  merge { 5-0 4-2 } spacing(1) repeat(2) { merge { 5-0 4-2 } } spacing(4)
  1-3 spacing(2) 1-0 2-3 2-0 3-2b1r 3-2 merge { 6-0 5-2 }
  `,
  `
  header (Deep Purple - Smoke On The Water Riff)
  merge { 4-5 5-5 } merge { 3-3 4-3 } merge { 3-5 4-5 }
  merge { 4-5 5-5 } merge { 3-3 4-3 } merge { 3-6 4-6 } spacing(2) merge { 3-5 4-5 } spacing(3)
  merge { 4-5 5-5 } merge { 3-3 4-3 } merge { 3-5 4-5 } spacing(4)
  merge { 3-3 4-3 } spacing(3) merge { 4-5 5-5 }
  `,
  `
  header (Survivor - Eye Of The Tiger Riff)
  merge { 5-3 4-5 3-5 } spacing(4) 
  repeat(2) { merge { 5-3 4-5 3-5 } spacing(2) merge { 5-1 4-3 3-3 } merge { 5-3 4-5 3-5 } spacing(4) }
  merge { 5-3 4-5 3-5 } spacing(2) merge { 6-3 5-5 4-5 } merge { 6-4 5-6 4-6 }
  spacing(3) footer(x2)
  `,
  // Has the same notes as "Eye Of The Tiger": a known mistake, kept as it is.
  `
  header (Pink Floyd - Money Riff)
  merge { 5-3 4-5 3-5 } spacing(4) 
  repeat(2) { merge { 5-3 4-5 3-5 } spacing(2) merge { 5-1 4-3 3-3 } merge { 5-3 4-5 3-5 } spacing(4) }
  merge { 5-3 4-5 3-5 } spacing(2) merge { 6-3 5-5 4-5 } merge { 6-4 5-6 4-6 }
  spacing(3) footer(x2)
  `,
].map((instructions) => instructions.replace(/[\r\n]/g, '').trim());

/** Compiles each riff to its blocks. Throws when one doesn't compile, so that the build fails. */
export async function compileRiffs(riffsInstructions: string[]): Promise<string[][][]> {
  return Promise.all(
    riffsInstructions.map(async (instructions) => {
      const compilationResult = await compileTablature(instructions, RIFFS_COMPILATION_OPTIONS);

      if (!isSuccessfulTablatureCompilationResult(compilationResult)) {
        const reasons = compilationResult.compilationErrors.map(
          ({ instruction, compilationErrorMessage }) => `${instruction}: ${compilationErrorMessage}`
        );
        throw new Error(`Failed to compile the riff "${instructions}". ${reasons.join(' ')}`);
      }

      return compilationResult.compiledTablature.tablature;
    })
  );
}
