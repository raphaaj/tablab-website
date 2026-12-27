import { compileInstructionExamples } from '@/lib/instruction-examples-setup/compile-instruction-examples';
import {
  InstructionExample,
  InstructionExamplesSetup,
  InstructionExampleTypeEnum,
} from '@/lib/instruction-examples-setup/instruction-examples-setup';

function createSetup(instructions: string[]): InstructionExamplesSetup<InstructionExample> {
  return {
    initialSpacing: 1,
    numberOfStrings: 2,
    rowsLength: 15,
    instructionExamples: instructions.map((instruction) => ({
      type: InstructionExampleTypeEnum.Instruction,
      instruction,
    })),
  };
}

describe(compileInstructionExamples.name, () => {
  it('returns each example with its block, in order', async () => {
    const setup = createSetup(['1-0', 'm { 1-2 2-3 }']);

    expect(await compileInstructionExamples(setup, 'en-US')).toEqual([
      {
        instructionExample: setup.instructionExamples[0],
        block: ['               ', '-0-------------', '---------------', '               '],
      },
      {
        instructionExample: setup.instructionExamples[1],
        block: ['               ', '-2-------------', '-3-------------', '               '],
      },
    ]);
  });

  it('fails when an example does not compile, naming it', async () => {
    await expect(
      compileInstructionExamples(createSetup(['1-0', 'm { 1-0 9-5 }']), 'en-US')
    ).rejects.toThrow('m { 1-0 9-5 }');
  });
});
