import { InstructionExampleTypeEnum } from './instruction-example-type-enum';

export type BasicInstructionExample = {
  type: InstructionExampleTypeEnum.BasicInstruction;
  instruction: string;
  string: number;
  fret: string;
};
