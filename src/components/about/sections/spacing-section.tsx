import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import { CompiledInstructionExample } from '@/lib/instruction-examples-setup/compile-instruction-examples';
import InstructionExamplesTable from '@/components/about/instruction-examples-table';
import InstructionSyntaxList from '@/components/about/instruction-syntax-list';
import ChipCode from '@/components/common/chip-code';
import SectionHeading from '@/components/common/section-heading';
import { InstructionExample } from '@/lib/instruction-examples-setup/instruction-examples-setup';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface SpacingSectionProps {
  compiledInstructionExamples: CompiledInstructionExample<InstructionExample>[];
}

const SpacingSection: FC<SpacingSectionProps> = ({ compiledInstructionExamples }) => {
  const t = useTranslations('about');

  const copyToClipboardSnackbarMessage = t('actions.copyToClipboard.snackbarMessage');
  const spacingInstructionCode = () => (
    <ChipCode code="spacing" snackbarMessage={copyToClipboardSnackbarMessage} />
  );
  const spacingCharacterCode = () => <ChipCode code="-" />;

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.spacing} level={1}>
        {t('sections.advancedInstructions.childSections.spacing.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.spacing.introduction', {
          spacingInstructionCode,
          spacingCharacterCode,
        })}
      </Typography>

      <InstructionSyntaxList
        extendedInstructionSyntax={t(
          'sections.advancedInstructions.childSections.spacing.extendedInstructionSyntax'
        )}
        shortInstructionSyntax={t(
          'sections.advancedInstructions.childSections.spacing.shortInstructionSyntax'
        )}
      />

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.spacing.examplesIntroduction', {
          spacingInstructionCode,
        })}
      </Typography>

      <InstructionExamplesTable
        ariaLabel={t(
          'sections.advancedInstructions.childSections.spacing.examplesTable.description'
        )}
        copyToClipboardSnackbarMessage={copyToClipboardSnackbarMessage}
        instructionHeader={t(
          'sections.advancedInstructions.childSections.spacing.examplesTable.headers.instruction'
        )}
        resultHeader={t(
          'sections.advancedInstructions.childSections.spacing.examplesTable.headers.result'
        )}
        rows={compiledInstructionExamples.map(({ block, instructionExample }) => ({
          block,
          instruction: instructionExample.instruction,
        }))}
      />
    </section>
  );
};

export default SpacingSection;
