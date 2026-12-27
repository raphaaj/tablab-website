export type TablatureInstructionCompilationError = {
  instruction: string;
  instructionStartIndex: number;
  instructionEndIndex: number;
  compilationErrorType: string;
  compilationErrorMessage: string;
  childInstructionsCompilationErrors: TablatureInstructionCompilationError[] | null;
};
