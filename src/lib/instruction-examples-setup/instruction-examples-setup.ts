import { BasicInstructionExample } from '@/lib/instruction-examples-setup/types/basic-instruction-example';
import { BasicInstructionExampleSource } from '@/lib/instruction-examples-setup/types/basic-instruction-example-source';
import { BasicInstructionWithTechniqueExample } from '@/lib/instruction-examples-setup/types/basic-instruction-with-technique-example';
import { BasicInstructionWithTechniqueExampleSource } from '@/lib/instruction-examples-setup/types/basic-instruction-with-technique-example-source';
import { InstructionExample } from '@/lib/instruction-examples-setup/types/instruction-example';
import { InstructionExampleTypeEnum } from '@/lib/instruction-examples-setup/types/instruction-example-type-enum';
import { InstructionExamplesSetup } from '@/lib/instruction-examples-setup/types/instruction-examples-setup';

export type { BasicInstructionExample } from '@/lib/instruction-examples-setup/types/basic-instruction-example';
export type { BasicInstructionWithTechniqueExample } from '@/lib/instruction-examples-setup/types/basic-instruction-with-technique-example';
export type { InstructionExample } from '@/lib/instruction-examples-setup/types/instruction-example';
export { InstructionExampleTypeEnum } from '@/lib/instruction-examples-setup/types/instruction-example-type-enum';
export type { InstructionExamplesSetup } from '@/lib/instruction-examples-setup/types/instruction-examples-setup';
export type { TechniqueType } from '@/lib/instruction-examples-setup/types/technique-type';

const BASIC_INSTRUCTION_EXAMPLE_SOURCES: BasicInstructionExampleSource[] = [
  { string: 1, fret: '0' },
  { string: 6, fret: '0' },
  { string: 3, fret: '5' },
  { string: 4, fret: '7' },
];

const BASIC_INSTRUCTION_WITH_TECHNIQUE_EXAMPLE_SOURCES: BasicInstructionWithTechniqueExampleSource[] =
  [
    { string: 1, fret: '5/7', techniqueType: 'slideUp' },
    { string: 3, fret: '7\\5', techniqueType: 'slideDown' },
    { string: 3, fret: '7b9', techniqueType: 'bend' },
    { string: 2, fret: '7h9', techniqueType: 'hammerOn' },
    { string: 5, fret: '8p7', techniqueType: 'pullOff' },
  ];

const FOOTER_INSTRUCTION_EXAMPLES: InstructionExample[] = [
  { type: InstructionExampleTypeEnum.Instruction, instruction: 'footer(x2) footer(x3)' },
  { type: InstructionExampleTypeEnum.Instruction, instruction: '2-3 4-5 f(x2) 4-5 5-7 f(x3)' },
];

const HEADER_INSTRUCTION_EXAMPLES: InstructionExample[] = [
  { type: InstructionExampleTypeEnum.Instruction, instruction: 'header(Intro) header(Chorus)' },
  {
    type: InstructionExampleTypeEnum.Instruction,
    instruction: 'h(Intro) 2-0 4-0 h(Chorus) 3-0 5-0',
  },
];

const MERGE_INSTRUCTION_EXAMPLES: InstructionExample[] = [
  {
    type: InstructionExampleTypeEnum.Instruction,
    instruction: 'merge { 1-0 2-0 3-0 4-0 5-0 6-0 }',
  },
  { type: InstructionExampleTypeEnum.Instruction, instruction: 'merge { 1-0 2-2 3-2 4-2 5-0 }' },
  { type: InstructionExampleTypeEnum.Instruction, instruction: 'm { 1-0 2-1 3-0 4-2 5-3 }' },
  { type: InstructionExampleTypeEnum.Instruction, instruction: 'm { 5-7 6-5 }' },
];

const REPEAT_INSTRUCTION_EXAMPLES: InstructionExample[] = [
  { type: InstructionExampleTypeEnum.Instruction, instruction: 'repeat(2) { 1-0 2-0 3-0 }' },
  { type: InstructionExampleTypeEnum.Instruction, instruction: 'repeat(3) { 1-0 2-0 3-0 }' },
  {
    type: InstructionExampleTypeEnum.Instruction,
    instruction: 'r(2) { merge { 5-7 6-5 } 5-7 6-5 }',
  },
  {
    type: InstructionExampleTypeEnum.Instruction,
    instruction: 'r(2) { repeat(3) { 1-0 2-0 } 3-0 }',
  },
];

const SPACING_INSTRUCTION_EXAMPLES: InstructionExample[] = [
  {
    type: InstructionExampleTypeEnum.Instruction,
    instruction: '1-0 spacing(4) 1-0 spacing(2) 1-0',
  },
  { type: InstructionExampleTypeEnum.Instruction, instruction: '1-0 s(1) 3-0 s(4) 2-0' },
];

export function getBasicInstructionExamplesSetup(): InstructionExamplesSetup<BasicInstructionExample> {
  const instructionExamples: BasicInstructionExample[] = BASIC_INSTRUCTION_EXAMPLE_SOURCES.map(
    ({ string, fret }) => ({
      type: InstructionExampleTypeEnum.BasicInstruction,
      instruction: `${string}-${fret}`,
      string,
      fret,
    })
  );

  return { initialSpacing: 3, numberOfStrings: 6, rowsLength: 15, instructionExamples };
}

export function getBasicInstructionWithTechniqueExamplesSetup(): InstructionExamplesSetup<BasicInstructionWithTechniqueExample> {
  const instructionExamples: BasicInstructionWithTechniqueExample[] =
    BASIC_INSTRUCTION_WITH_TECHNIQUE_EXAMPLE_SOURCES.map(({ string, fret, techniqueType }) => ({
      type: InstructionExampleTypeEnum.BasicInstructionWithTechnique,
      instruction: `${string}-${fret}`,
      string,
      fret,
      techniqueType,
    }));

  return { initialSpacing: 3, numberOfStrings: 6, rowsLength: 15, instructionExamples };
}

export function getFooterInstructionExamplesSetup(): InstructionExamplesSetup<InstructionExample> {
  return {
    initialSpacing: 3,
    numberOfStrings: 6,
    rowsLength: 27,
    instructionExamples: FOOTER_INSTRUCTION_EXAMPLES.slice(),
  };
}

export function getHeaderInstructionExamplesSetup(): InstructionExamplesSetup<InstructionExample> {
  return {
    initialSpacing: 3,
    numberOfStrings: 6,
    rowsLength: 27,
    instructionExamples: HEADER_INSTRUCTION_EXAMPLES.slice(),
  };
}

export function getMergeInstructionExamplesSetup(): InstructionExamplesSetup<InstructionExample> {
  return {
    initialSpacing: 3,
    numberOfStrings: 6,
    rowsLength: 15,
    instructionExamples: MERGE_INSTRUCTION_EXAMPLES.slice(),
  };
}

export function getRepeatInstructionExamplesSetup(): InstructionExamplesSetup<InstructionExample> {
  return {
    initialSpacing: 2,
    numberOfStrings: 6,
    rowsLength: 44,
    instructionExamples: REPEAT_INSTRUCTION_EXAMPLES.slice(),
  };
}

export function getSpacingInstructionExamplesSetup(): InstructionExamplesSetup<InstructionExample> {
  return {
    initialSpacing: 3,
    numberOfStrings: 6,
    rowsLength: 15,
    instructionExamples: SPACING_INSTRUCTION_EXAMPLES.slice(),
  };
}
