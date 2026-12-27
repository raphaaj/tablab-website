import { SectionHeadingLevel } from '@/components/common/section-heading';

/** What follows `#` in a link to each section. */
export const ABOUT_SECTION_IDS = {
  introduction: 'introduction',
  basicInstruction: 'basic-instruction',
  techniques: 'basic-instruction-with-technique',
  advancedInstructions: 'advanced-instructions',
  merge: 'advanced-instruction-merge',
  repeat: 'advanced-instruction-repeat',
  break: 'advanced-instruction-break',
  spacing: 'advanced-instruction-spacing',
  header: 'advanced-instruction-header',
  footer: 'advanced-instruction-footer',
  tablatureComposition: 'composing-the-tablature',
} as const;

export type AboutSection = {
  id: string;
  level: SectionHeadingLevel;
  nameKey: string;
};

export const ABOUT_SECTIONS: AboutSection[] = [
  { id: ABOUT_SECTION_IDS.introduction, level: 0, nameKey: 'sections.introduction.name' },
  { id: ABOUT_SECTION_IDS.basicInstruction, level: 0, nameKey: 'sections.basicInstruction.name' },
  {
    id: ABOUT_SECTION_IDS.techniques,
    level: 1,
    nameKey: 'sections.basicInstruction.childSections.techniques.name',
  },
  {
    id: ABOUT_SECTION_IDS.advancedInstructions,
    level: 0,
    nameKey: 'sections.advancedInstructions.name',
  },
  {
    id: ABOUT_SECTION_IDS.merge,
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.merge.name',
  },
  {
    id: ABOUT_SECTION_IDS.repeat,
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.repeat.name',
  },
  {
    id: ABOUT_SECTION_IDS.break,
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.break.name',
  },
  {
    id: ABOUT_SECTION_IDS.spacing,
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.spacing.name',
  },
  {
    id: ABOUT_SECTION_IDS.header,
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.header.name',
  },
  {
    id: ABOUT_SECTION_IDS.footer,
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.footer.name',
  },
  {
    id: ABOUT_SECTION_IDS.tablatureComposition,
    level: 0,
    nameKey: 'sections.tablatureComposition.name',
  },
];
