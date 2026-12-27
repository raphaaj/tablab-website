import { InstructionExampleTypeEnum } from './instruction-example-type-enum';
import { TechniqueType } from './technique-type';

export type BasicInstructionWithTechniqueExample = {
  type: InstructionExampleTypeEnum.BasicInstructionWithTechnique;
  instruction: string;
  string: number;
  fret: string;
  techniqueType: TechniqueType;
};
