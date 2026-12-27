import { InstructionExampleTypeEnum } from './instruction-example-type-enum';

export type InstructionExample = {
  type: InstructionExampleTypeEnum;
  instruction: string;
};
