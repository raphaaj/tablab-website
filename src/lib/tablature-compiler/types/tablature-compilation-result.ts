import { CompiledTablature } from './compiled-tablature';
import { TablatureInstructionCompilationError } from './tablature-instruction-compilation-error';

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
