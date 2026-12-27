import {
  getBasicInstructionExamplesSetup,
  getBasicInstructionWithTechniqueExamplesSetup,
  getFooterInstructionExamplesSetup,
  getHeaderInstructionExamplesSetup,
  getMergeInstructionExamplesSetup,
  getRepeatInstructionExamplesSetup,
  getSpacingInstructionExamplesSetup,
  InstructionExampleTypeEnum,
} from '@/lib/instruction-examples-setup/instruction-examples-setup';

describe(getBasicInstructionExamplesSetup.name, () => {
  it('returns the basic instruction examples setup', () => {
    expect(getBasicInstructionExamplesSetup()).toEqual({
      initialSpacing: 3,
      numberOfStrings: 6,
      rowsLength: 15,
      instructionExamples: [
        {
          type: InstructionExampleTypeEnum.BasicInstruction,
          instruction: '1-0',
          string: 1,
          fret: '0',
        },
        {
          type: InstructionExampleTypeEnum.BasicInstruction,
          instruction: '6-0',
          string: 6,
          fret: '0',
        },
        {
          type: InstructionExampleTypeEnum.BasicInstruction,
          instruction: '3-5',
          string: 3,
          fret: '5',
        },
        {
          type: InstructionExampleTypeEnum.BasicInstruction,
          instruction: '4-7',
          string: 4,
          fret: '7',
        },
      ],
    });
  });
});

describe(getBasicInstructionWithTechniqueExamplesSetup.name, () => {
  it('returns the basic instruction with technique examples setup', () => {
    expect(getBasicInstructionWithTechniqueExamplesSetup()).toEqual({
      initialSpacing: 3,
      numberOfStrings: 6,
      rowsLength: 15,
      instructionExamples: [
        {
          type: InstructionExampleTypeEnum.BasicInstructionWithTechnique,
          instruction: '1-5/7',
          string: 1,
          fret: '5/7',
          techniqueType: 'slideUp',
        },
        {
          type: InstructionExampleTypeEnum.BasicInstructionWithTechnique,
          instruction: '3-7\\5',
          string: 3,
          fret: '7\\5',
          techniqueType: 'slideDown',
        },
        {
          type: InstructionExampleTypeEnum.BasicInstructionWithTechnique,
          instruction: '3-7b9',
          string: 3,
          fret: '7b9',
          techniqueType: 'bend',
        },
        {
          type: InstructionExampleTypeEnum.BasicInstructionWithTechnique,
          instruction: '2-7h9',
          string: 2,
          fret: '7h9',
          techniqueType: 'hammerOn',
        },
        {
          type: InstructionExampleTypeEnum.BasicInstructionWithTechnique,
          instruction: '5-8p7',
          string: 5,
          fret: '8p7',
          techniqueType: 'pullOff',
        },
      ],
    });
  });
});

describe(getFooterInstructionExamplesSetup.name, () => {
  it('returns the footer instruction examples setup', () => {
    expect(getFooterInstructionExamplesSetup()).toEqual({
      initialSpacing: 3,
      numberOfStrings: 6,
      rowsLength: 27,
      instructionExamples: [
        { type: InstructionExampleTypeEnum.Instruction, instruction: 'footer(x2) footer(x3)' },
        {
          type: InstructionExampleTypeEnum.Instruction,
          instruction: '2-3 4-5 f(x2) 4-5 5-7 f(x3)',
        },
      ],
    });
  });

  it('returns a fresh instructionExamples array on each call', () => {
    expect(getFooterInstructionExamplesSetup().instructionExamples).not.toBe(
      getFooterInstructionExamplesSetup().instructionExamples
    );
  });
});

describe(getHeaderInstructionExamplesSetup.name, () => {
  it('returns the header instruction examples setup', () => {
    expect(getHeaderInstructionExamplesSetup()).toEqual({
      initialSpacing: 3,
      numberOfStrings: 6,
      rowsLength: 27,
      instructionExamples: [
        {
          type: InstructionExampleTypeEnum.Instruction,
          instruction: 'header(Intro) header(Chorus)',
        },
        {
          type: InstructionExampleTypeEnum.Instruction,
          instruction: 'h(Intro) 2-0 4-0 h(Chorus) 3-0 5-0',
        },
      ],
    });
  });
});

describe(getMergeInstructionExamplesSetup.name, () => {
  it('returns the merge instruction examples setup', () => {
    expect(getMergeInstructionExamplesSetup()).toEqual({
      initialSpacing: 3,
      numberOfStrings: 6,
      rowsLength: 15,
      instructionExamples: [
        {
          type: InstructionExampleTypeEnum.Instruction,
          instruction: 'merge { 1-0 2-0 3-0 4-0 5-0 6-0 }',
        },
        {
          type: InstructionExampleTypeEnum.Instruction,
          instruction: 'merge { 1-0 2-2 3-2 4-2 5-0 }',
        },
        { type: InstructionExampleTypeEnum.Instruction, instruction: 'm { 1-0 2-1 3-0 4-2 5-3 }' },
        { type: InstructionExampleTypeEnum.Instruction, instruction: 'm { 5-7 6-5 }' },
      ],
    });
  });
});

describe(getRepeatInstructionExamplesSetup.name, () => {
  it('returns the repeat instruction examples setup', () => {
    expect(getRepeatInstructionExamplesSetup()).toEqual({
      initialSpacing: 2,
      numberOfStrings: 6,
      rowsLength: 44,
      instructionExamples: [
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
      ],
    });
  });
});

describe(getSpacingInstructionExamplesSetup.name, () => {
  it('returns the spacing instruction examples setup', () => {
    expect(getSpacingInstructionExamplesSetup()).toEqual({
      initialSpacing: 3,
      numberOfStrings: 6,
      rowsLength: 15,
      instructionExamples: [
        {
          type: InstructionExampleTypeEnum.Instruction,
          instruction: '1-0 spacing(4) 1-0 spacing(2) 1-0',
        },
        { type: InstructionExampleTypeEnum.Instruction, instruction: '1-0 s(1) 3-0 s(4) 2-0' },
      ],
    });
  });
});
