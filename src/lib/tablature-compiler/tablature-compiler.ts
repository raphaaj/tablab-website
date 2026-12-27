import 'server-only';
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

/**
 * Compiles instructions that are part of the app and returns the blocks. Throws when they are
 * invalid, which makes the build fail.
 */
export async function compileTablatureOrThrow(
  instructions: string,
  options: TablatureCompilationOptions
): Promise<string[][]> {
  const result = await compileTablature(instructions, options);

  if (!isSuccessfulTablatureCompilationResult(result)) {
    const reasons = result.compilationErrors.flatMap(describeCompilationError);
    throw new Error([`Failed to compile "${instructions}":`, ...reasons].join('\n'));
  }

  return result.compiledTablature.tablature;
}

export function isSuccessfulTablatureCompilationResult(
  result: TablatureCompilationResult
): result is SuccessfulTablatureCompilationResult {
  return result.tablatureCompiledSuccessfully;
}

function describeCompilationError(error: TablatureInstructionCompilationError): string[] {
  return [
    `- ${error.instruction}: ${error.message}`,
    ...error.children.flatMap(describeCompilationError),
  ];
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

  return {
    instruction: parsedInstruction.value,
    startIndex: parsedInstruction.readFromIndex,
    endIndex: parsedInstruction.readToIndex,
    reason: writeResult.failureReasonIdentifier!,
    message: writeResult.failureMessage!,
    children: (writeResult.childResults ?? [])
      .filter((childResult) => !childResult.success)
      .map(toTablatureInstructionCompilationError),
  };
}
