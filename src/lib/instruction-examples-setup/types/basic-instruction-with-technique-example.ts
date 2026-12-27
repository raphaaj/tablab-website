import { InstructionExampleTypeEnum } from '@/lib/instruction-examples-setup/types/instruction-example-type-enum';
import { TechniqueType } from '@/lib/instruction-examples-setup/types/technique-type';

export type BasicInstructionWithTechniqueExample = {
  type: InstructionExampleTypeEnum.BasicInstructionWithTechnique;
  instruction: string;
  string: number;
  fret: string;
  techniqueType: TechniqueType;
};
