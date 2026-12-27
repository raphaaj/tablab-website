import {
  InstructionExample,
  InstructionExamplesSetup,
} from '@/lib/instruction-examples-setup/instruction-examples-setup';
import { compileTablatureOrThrow } from '@/lib/tablature-compiler/tablature-compiler';

export type CompiledInstructionExample<TInstructionExample extends InstructionExample> = {
  block: string[];
  instructionExample: TInstructionExample;
};

/**
 * Compiles every example of the given setup to its tablature block. The examples are authored so
 * that each one fits in a single block, so only the first block is kept.
 */
export async function compileInstructionExamples<TInstructionExample extends InstructionExample>(
  instructionExamplesSetup: InstructionExamplesSetup<TInstructionExample>,
  locale: string
): Promise<CompiledInstructionExample<TInstructionExample>[]> {
  const { initialSpacing, instructionExamples, numberOfStrings, rowsLength } =
    instructionExamplesSetup;

  const compiledInstructionExamples: CompiledInstructionExample<TInstructionExample>[] = [];

  for (const instructionExample of instructionExamples) {
    const [block] = await compileTablatureOrThrow(instructionExample.instruction, {
      initialSpacing,
      numberOfStrings,
      rowsLength,
      locale,
    });

    compiledInstructionExamples.push({ block, instructionExample });
  }

  return compiledInstructionExamples;
}
