import {
  compileTablature,
  compileTablatureOrThrow,
  FailedTablatureCompilationResult,
  isSuccessfulTablatureCompilationResult,
  SuccessfulTablatureCompilationResult,
  TablatureCompilationOptions,
} from './tablature-compiler';

describe(compileTablature.name, () => {
  it('should return a successful compiled tablature on success', async () => {
    const instructions = '1-0';
    const options: TablatureCompilationOptions = {
      initialSpacing: 1,
      numberOfStrings: 6,
      rowsLength: 15,
      locale: null,
    };

    const result = await compileTablature(instructions, options);

    expect(result.tablatureCompiledSuccessfully).toBe(true);
    expect(
      (result as SuccessfulTablatureCompilationResult).compiledTablature.tablature
    ).toBeDefined();
    expect(
      (result as SuccessfulTablatureCompilationResult).compiledTablature.tablatureCompilationOptions
    ).toBe(options);
  });

  it('should describe each instruction that failed, with its failed child instructions', async () => {
    const result = await compileTablature('1-0 9-1 r(2) { 1-0 9-2 }', {
      initialSpacing: 1,
      numberOfStrings: 6,
      rowsLength: 15,
      locale: 'en-US',
    });

    expect(result).toEqual({
      tablatureCompiledSuccessfully: false,
      compilationErrors: [
        {
          instruction: '9-1',
          startIndex: 4,
          endIndex: 6,
          reason: 'BASIC_INSTRUCTION_WITH_NON_WRITABLE_NOTE',
          message: 'String value must be between 1 and 6',
          children: [],
        },
        {
          instruction: 'r(2) { 1-0 9-2 }',
          startIndex: 8,
          endIndex: 23,
          reason: 'REPEAT_INSTRUCTION_WITH_INVALID_TARGETS',
          message: 'Failed to write the given target instructions to the tab',
          children: [
            {
              instruction: '9-2',
              startIndex: 19,
              endIndex: 21,
              reason: 'BASIC_INSTRUCTION_WITH_NON_WRITABLE_NOTE',
              message: 'String value must be between 1 and 6',
              children: [],
            },
          ],
        },
      ],
    });
  });

  it.each([
    ['en-US', 'String value must be between 1 and 6'],
    ['pt-BR', 'O valor indicado para a corda deve estar entre 1 e 6'],
    ['zz-ZZ', 'O valor indicado para a corda deve estar entre 1 e 6'],
    [null, 'O valor indicado para a corda deve estar entre 1 e 6'],
  ])('should explain the failures in the given language - %s', async (locale, message) => {
    const result = await compileTablature('0-0', {
      initialSpacing: 1,
      numberOfStrings: 6,
      rowsLength: 15,
      locale,
    });

    expect((result as FailedTablatureCompilationResult).compilationErrors).toMatchObject([
      { message },
    ]);
  });
});

describe(compileTablatureOrThrow.name, () => {
  const options = { initialSpacing: 1, numberOfStrings: 2, rowsLength: 15, locale: 'en-US' };

  it('returns the blocks', async () => {
    expect(await compileTablatureOrThrow('1-0', options)).toEqual([
      ['               ', '-0-------------', '---------------', '               '],
    ]);
  });

  it('fails with the reason of each invalid instruction, child instructions included', async () => {
    const compilation = compileTablatureOrThrow('1-0 9-1 r(2) { 1-0 8-2 }', options);

    await expect(compilation).rejects.toThrow(
      [
        'Failed to compile "1-0 9-1 r(2) { 1-0 8-2 }":',
        '- 9-1: String value must be between 1 and 2',
        '- r(2) { 1-0 8-2 }: Failed to write the given target instructions to the tab',
        '- 8-2: String value must be between 1 and 2',
      ].join('\n')
    );
  });
});

describe(isSuccessfulTablatureCompilationResult.name, () => {
  it('should return true if the given tablature compilation result is a successful one', () => {
    const result: SuccessfulTablatureCompilationResult = {
      tablatureCompiledSuccessfully: true,
      compiledTablature: {
        tablature: [],
        tablatureCompilationOptions: {
          initialSpacing: 1,
          numberOfStrings: 6,
          rowsLength: 15,
          locale: null,
        },
      },
    };

    expect(isSuccessfulTablatureCompilationResult(result)).toBe(true);
  });

  it('should return false if the given tablature compilation result is a failed one', () => {
    const result: FailedTablatureCompilationResult = {
      tablatureCompiledSuccessfully: false,
      compilationErrors: [],
    };

    expect(isSuccessfulTablatureCompilationResult(result)).toBe(false);
  });
});
