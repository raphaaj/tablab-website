export type TablatureInstructionCompilationError = {
  instruction: string;
  startIndex: number;
  /** The index of the last character of the instruction. */
  endIndex: number;
  /** The identifier that the `tablab` library gives to the failure. */
  reason: string;
  message: string;
  /** The compilation errors of the child instructions. */
  children: TablatureInstructionCompilationError[];
};
