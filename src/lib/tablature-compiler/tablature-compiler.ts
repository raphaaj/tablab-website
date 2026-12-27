import { defaultLocale, SupportedLocale, supportedLocales } from '@/i18n/locales';
import { TablatureCompilationOptions } from '@/lib/tablature-compiler/types/tablature-compilation-options';
import {
  SuccessfulTablatureCompilationResult,
  TablatureCompilationResult,
} from '@/lib/tablature-compiler/types/tablature-compilation-result';
import { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/types/tablature-instruction-compilation-error';
import { BaseWriteResult, MethodInstruction, Parser, Tab } from 'tablab';
import { localize, Localizer } from 'tablab-i18n';

export type { CompiledTablature } from '@/lib/tablature-compiler/types/compiled-tablature';
export type { TablatureCompilationOptions } from '@/lib/tablature-compiler/types/tablature-compilation-options';
export type {
  FailedTablatureCompilationResult,
  SuccessfulTablatureCompilationResult,
  TablatureCompilationResult,
} from '@/lib/tablature-compiler/types/tablature-compilation-result';
export type { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/types/tablature-instruction-compilation-error';

const METHOD_INSTRUCTION_ALIAS_TO_IDENTIFIER_MAP: Record<string, string> = {
  ...Parser.DEFAULT_METHOD_INSTRUCTION_ALIAS_2_IDENTIFIER_MAP,
  b: MethodInstruction.Break,
  f: MethodInstruction.Footer,
  h: MethodInstruction.Header,
  m: MethodInstruction.Merge,
  r: MethodInstruction.Repeat,
  s: MethodInstruction.SetSpacing,
};

export async function compileTablature(
  instructions: string,
  options: TablatureCompilationOptions
): Promise<TablatureCompilationResult> {
  const tablature = new Tab({
    numberOfStrings: options.numberOfStrings,
    spacing: options.initialSpacing,
  });
  const parser = new Parser({
    methodInstructionAlias2IdentifierMap: METHOD_INSTRUCTION_ALIAS_TO_IDENTIFIER_MAP,
  });

  const parsedInstructions = await parser.parseAllAsync(instructions);

  const failedWriteResults: BaseWriteResult[] = [];
  for (const parsedInstruction of parsedInstructions) {
    const writeResult = parsedInstruction.writeOnTab(tablature);
    if (!writeResult.success) failedWriteResults.push(writeResult);
  }

  if (failedWriteResults.length === 0) {
    return {
      tablatureCompiledSuccessfully: true,
      compiledTablature: {
        tablature: tablature.format(options.rowsLength),
        tablatureCompilationOptions: options,
      },
    };
  }

  resolveLocalizer(options.locale)(failedWriteResults);

  return {
    tablatureCompiledSuccessfully: false,
    compilationErrors: failedWriteResults.map(toTablatureInstructionCompilationError),
  };
}

export function isSuccessfulTablatureCompilationResult(
  result: TablatureCompilationResult
): result is SuccessfulTablatureCompilationResult {
  return result.tablatureCompiledSuccessfully;
}

function resolveLocalizer(locale: string | null): Localizer {
  const resolvedLocale = isSupportedLocale(locale) ? locale : defaultLocale;
  return localize[resolvedLocale];
}

function isSupportedLocale(locale: string | null): locale is SupportedLocale {
  return supportedLocales.includes(locale as SupportedLocale);
}

function toTablatureInstructionCompilationError(
  writeResult: BaseWriteResult
): TablatureInstructionCompilationError {
  const parsedInstruction = writeResult.instructionWriter.parsedInstruction;

  let childInstructionsCompilationErrors: TablatureInstructionCompilationError[] | null = null;
  if (writeResult.childResults) {
    childInstructionsCompilationErrors = writeResult.childResults
      .filter((childResult) => !childResult.success)
      .map(toTablatureInstructionCompilationError);
  }

  return {
    instruction: parsedInstruction.value,
    instructionStartIndex: parsedInstruction.readFromIndex,
    instructionEndIndex: parsedInstruction.readToIndex,
    compilationErrorType: writeResult.failureReasonIdentifier!,
    compilationErrorMessage: writeResult.failureMessage!,
    childInstructionsCompilationErrors,
  };
}
