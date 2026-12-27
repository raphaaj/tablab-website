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

export interface HeaderSectionProps {
  compiledInstructionExamples: CompiledInstructionExample<InstructionExample>[];
}

const HeaderSection: FC<HeaderSectionProps> = ({ compiledInstructionExamples }) => {
  const t = useTranslations('about');

  const copyToClipboardSnackbarMessage = t('actions.copyToClipboard.snackbarMessage');
  const headerInstructionCode = () => (
    <ChipCode code="header" snackbarMessage={copyToClipboardSnackbarMessage} />
  );

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.header} level={1}>
        {t('sections.advancedInstructions.childSections.header.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.header.introduction', {
          headerInstructionCode,
        })}
      </Typography>

      <InstructionSyntaxList
        extendedInstructionSyntax={t(
          'sections.advancedInstructions.childSections.header.extendedInstructionSyntax'
        )}
        shortInstructionSyntax={t(
          'sections.advancedInstructions.childSections.header.shortInstructionSyntax'
        )}
      />

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.header.examplesIntroduction', {
          headerInstructionCode,
        })}
      </Typography>

      <InstructionExamplesTable
        ariaLabel={t(
          'sections.advancedInstructions.childSections.header.examplesTable.description'
        )}
        copyToClipboardSnackbarMessage={copyToClipboardSnackbarMessage}
        discardHeader={false}
        discardFooter={true}
        instructionHeader={t(
          'sections.advancedInstructions.childSections.header.examplesTable.headers.instruction'
        )}
        resultHeader={t(
          'sections.advancedInstructions.childSections.header.examplesTable.headers.result'
        )}
        rows={compiledInstructionExamples.map(({ block, instructionExample }) => ({
          block,
          instruction: instructionExample.instruction,
        }))}
      />
    </section>
  );
};

export default HeaderSection;
