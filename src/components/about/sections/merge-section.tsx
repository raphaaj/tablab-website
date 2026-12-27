import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import { CompiledInstructionExample } from '@/lib/instruction-examples-setup/compile-instruction-examples';
import InstructionExamplesTable from '@/components/about/instruction-examples-table';
import InstructionSyntaxList from '@/components/about/instruction-syntax-list';
import ChipCode from '@/components/common/chip-code';
import SectionHeading from '@/components/common/section-heading';
import { InstructionExample } from '@/lib/instruction-examples-setup/instruction-examples-setup';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface MergeSectionProps {
  compiledInstructionExamples: CompiledInstructionExample<InstructionExample>[];
}

const MergeSection: FC<MergeSectionProps> = ({ compiledInstructionExamples }) => {
  const t = useTranslations('about');

  const copyToClipboardSnackbarMessage = t('actions.copyToClipboard.snackbarMessage');
  const mergeInstructionCode = () => (
    <ChipCode code="merge" snackbarMessage={copyToClipboardSnackbarMessage} />
  );

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.merge} level={1}>
        {t('sections.advancedInstructions.childSections.merge.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.merge.introduction', {
          mergeInstructionCode,
        })}
      </Typography>

      <InstructionSyntaxList
        extendedInstructionSyntax={t(
          'sections.advancedInstructions.childSections.merge.extendedInstructionSyntax'
        )}
        shortInstructionSyntax={t(
          'sections.advancedInstructions.childSections.merge.shortInstructionSyntax'
        )}
      />

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.merge.examplesIntroduction', {
          mergeInstructionCode,
        })}
      </Typography>

      <InstructionExamplesTable
        ariaLabel={t('sections.advancedInstructions.childSections.merge.examplesTable.description')}
        copyToClipboardSnackbarMessage={copyToClipboardSnackbarMessage}
        instructionHeader={t(
          'sections.advancedInstructions.childSections.merge.examplesTable.headers.instruction'
        )}
        resultHeader={t(
          'sections.advancedInstructions.childSections.merge.examplesTable.headers.result'
        )}
        rows={compiledInstructionExamples.map(({ block, instructionExample }) => ({
          block,
          instruction: instructionExample.instruction,
        }))}
      />

      <Alert severity="warning">
        <Typography>
          {t.rich(
            'sections.advancedInstructions.childSections.merge.relevantObservations.orderOfInstructionsToMerge',
            {
              mergeInstructionCode,
            }
          )}
        </Typography>
      </Alert>
    </section>
  );
};

export default MergeSection;
