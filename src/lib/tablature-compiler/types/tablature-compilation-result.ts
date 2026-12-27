import { CompiledTablature } from '@/lib/tablature-compiler/types/compiled-tablature';
import { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/types/tablature-instruction-compilation-error';

export type SuccessfulTablatureCompilationResult = {
  tablatureCompiledSuccessfully: true;
  compiledTablature: CompiledTablature;
};

export type FailedTablatureCompilationResult = {
  tablatureCompiledSuccessfully: false;
  compilationErrors: TablatureInstructionCompilationError[];
};

export type TablatureCompilationResult =
  SuccessfulTablatureCompilationResult | FailedTablatureCompilationResult;
