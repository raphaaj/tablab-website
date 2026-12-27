import { InstructionExample } from '@/lib/instruction-examples-setup/types/instruction-example';

export type InstructionExamplesSetup<TInstructionExample extends InstructionExample> = {
  initialSpacing: number;
  instructionExamples: TInstructionExample[];
  numberOfStrings: number;
  rowsLength: number;
};
