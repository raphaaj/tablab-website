import { InstructionExampleTypeEnum } from '@/lib/instruction-examples-setup/types/instruction-example-type-enum';

export type InstructionExample = {
  type: InstructionExampleTypeEnum;
  instruction: string;
};
