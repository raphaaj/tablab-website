import { InstructionExampleTypeEnum } from '@/lib/instruction-examples-setup/types/instruction-example-type-enum';

export type BasicInstructionExample = {
  type: InstructionExampleTypeEnum.BasicInstruction;
  instruction: string;
  string: number;
  fret: string;
};
