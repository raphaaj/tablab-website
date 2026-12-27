# Tablab

A web editor that turns short written instructions into guitar tablatures, which can be read on screen or downloaded as a PDF.

## Language

### Tablature

**Tablature**:
The complete result of compiling a sequence of instructions, made up of one or more blocks.
_Avoid_: Tab

**Block**:
A group of rows read together from left to right: one row per string, plus a header row above and a footer row below.
_Avoid_: Section, line

**Row**:
A single line of text within a block.
_Avoid_: Line

**String**:
A string of the instrument, identified by its number. String 1 is the first string row of a block.

**Spacing**:
The number of filler characters written between consecutive notes.

**Riff**:
A ready-made tablature of a known song, shown on the home page as a demonstration.

### Instructions

**Instruction**:
A single command written by the user that contributes to the tablature.
_Avoid_: Command

**Basic instruction**:
An instruction that writes one note, given as a string and a fret (`1-3`), optionally with a technique.
_Avoid_: Note instruction

**Advanced instruction**:
A named instruction that combines, repeats, formats or annotates: merge, repeat, break, spacing, header or footer.
_Avoid_: Method instruction

**Child instruction**:
An instruction written inside an advanced instruction, such as the ones being repeated or merged.
_Avoid_: Target, nested instruction

**Technique**:
A playing effect noted after the fret in a basic instruction, such as a bend, slide or hammer-on.

### Process

**Compile**:
To turn a sequence of instructions into a tablature.
_Avoid_: Render, create, write

**Compilation error**:
The reason one instruction could not be compiled, including the compilation errors of its child instructions.
_Avoid_: Rendering error
