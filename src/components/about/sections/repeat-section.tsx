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

export interface RepeatSectionProps {
  compiledInstructionExamples: CompiledInstructionExample<InstructionExample>[];
}

const RepeatSection: FC<RepeatSectionProps> = ({ compiledInstructionExamples }) => {
  const t = useTranslations('about');

  const copyToClipboardSnackbarMessage = t('actions.copyToClipboard.snackbarMessage');
  const repeatInstructionCode = () => (
    <ChipCode code="repeat" snackbarMessage={copyToClipboardSnackbarMessage} />
  );

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.repeat} level={1}>
        {t('sections.advancedInstructions.childSections.repeat.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.repeat.introduction', {
          repeatInstructionCode,
        })}
      </Typography>

      <InstructionSyntaxList
        extendedInstructionSyntax={t(
          'sections.advancedInstructions.childSections.repeat.extendedInstructionSyntax'
        )}
        shortInstructionSyntax={t(
          'sections.advancedInstructions.childSections.repeat.shortInstructionSyntax'
        )}
      />

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.repeat.examplesIntroduction', {
          repeatInstructionCode,
        })}
      </Typography>

      <InstructionExamplesTable
        ariaLabel={t(
          'sections.advancedInstructions.childSections.repeat.examplesTable.description'
        )}
        copyToClipboardSnackbarMessage={copyToClipboardSnackbarMessage}
        discardHeader={true}
        discardFooter={true}
        instructionHeader={t(
          'sections.advancedInstructions.childSections.repeat.examplesTable.headers.instruction'
        )}
        resultHeader={t(
          'sections.advancedInstructions.childSections.repeat.examplesTable.headers.result'
        )}
        rows={compiledInstructionExamples.map(({ block, instructionExample }) => ({
          block,
          instruction: instructionExample.instruction,
        }))}
      />
    </section>
  );
};

export default RepeatSection;
