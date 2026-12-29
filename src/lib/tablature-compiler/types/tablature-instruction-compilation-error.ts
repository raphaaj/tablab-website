export type TablatureInstructionCompilationError = {
  instruction: string;
  startIndex: number;
  endIndex: number;
  reason: string;
  message: string;
  children: TablatureInstructionCompilationError[];
};
