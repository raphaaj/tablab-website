import { SectionHeadingLevel } from '@/components/common/section-heading';

export type AboutSection = {
  id: string;
  level: SectionHeadingLevel;
  nameKey: string;
};

export const ABOUT_SECTIONS: AboutSection[] = [
  { id: 'introduction', level: 0, nameKey: 'sections.introduction.name' },
  { id: 'basic-instruction', level: 0, nameKey: 'sections.basicInstruction.name' },
  {
    id: 'basic-instruction-with-technique',
    level: 1,
    nameKey: 'sections.basicInstruction.childSections.techniques.name',
  },
  { id: 'advanced-instructions', level: 0, nameKey: 'sections.advancedInstructions.name' },
  {
    id: 'advanced-instruction-merge',
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.merge.name',
  },
  {
    id: 'advanced-instruction-repeat',
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.repeat.name',
  },
  {
    id: 'advanced-instruction-break',
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.break.name',
  },
  {
    id: 'advanced-instruction-spacing',
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.spacing.name',
  },
  {
    id: 'advanced-instruction-header',
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.header.name',
  },
  {
    id: 'advanced-instruction-footer',
    level: 1,
    nameKey: 'sections.advancedInstructions.childSections.footer.name',
  },
  { id: 'composing-the-tablature', level: 0, nameKey: 'sections.tablatureComposition.name' },
];
