import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import { CompiledInstructionExample } from '@/lib/instruction-examples-setup/compile-instruction-examples';
import InstructionExamplesTable from '@/components/about/instruction-examples-table';
import InstructionSyntaxPresentation from '@/components/common/instruction-syntax-presentation';
import SectionHeading from '@/components/common/section-heading';
import { BasicInstructionExample } from '@/lib/instruction-examples-setup/instruction-examples-setup';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface BasicInstructionSectionProps {
  compiledInstructionExamples: CompiledInstructionExample<BasicInstructionExample>[];
}

const BasicInstructionSection: FC<BasicInstructionSectionProps> = ({
  compiledInstructionExamples,
}) => {
  const t = useTranslations('about');
  const tInstructionExamples = useTranslations('instruction-examples');

  const rows = compiledInstructionExamples.map(({ block, instructionExample }) => ({
    block,
    instruction: instructionExample.instruction,
    description: tInstructionExamples('basicInstruction.description', {
      string: instructionExample.string,
      fret: instructionExample.fret,
    }),
  }));

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.basicInstruction} level={0}>
        {t('sections.basicInstruction.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>{t('sections.basicInstruction.introduction')}</Typography>

      <InstructionSyntaxPresentation>
        {t('sections.basicInstruction.instructionSyntax')}
      </InstructionSyntaxPresentation>

      <Typography sx={{ mb: 2 }}>{t('sections.basicInstruction.examplesIntroduction')}</Typography>

      <InstructionExamplesTable
        ariaLabel={t('sections.basicInstruction.examplesTable.description')}
        copyToClipboardSnackbarMessage={t('actions.copyToClipboard.snackbarMessage')}
        descriptionHeader={t('sections.basicInstruction.examplesTable.headers.description')}
        disableBottomMargin
        instructionHeader={t('sections.basicInstruction.examplesTable.headers.instruction')}
        resultHeader={t('sections.basicInstruction.examplesTable.headers.result')}
        rows={rows}
      />
    </section>
  );
};

export default BasicInstructionSection;
