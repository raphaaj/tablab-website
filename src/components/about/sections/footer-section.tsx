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

export interface FooterSectionProps {
  compiledInstructionExamples: CompiledInstructionExample<InstructionExample>[];
}

const FooterSection: FC<FooterSectionProps> = ({ compiledInstructionExamples }) => {
  const t = useTranslations('about');

  const copyToClipboardSnackbarMessage = t('actions.copyToClipboard.snackbarMessage');
  const footerInstructionCode = () => (
    <ChipCode code="footer" snackbarMessage={copyToClipboardSnackbarMessage} />
  );

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.footer} level={1}>
        {t('sections.advancedInstructions.childSections.footer.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.footer.introduction', {
          footerInstructionCode,
        })}
      </Typography>

      <InstructionSyntaxList
        extendedInstructionSyntax={t(
          'sections.advancedInstructions.childSections.footer.extendedInstructionSyntax'
        )}
        shortInstructionSyntax={t(
          'sections.advancedInstructions.childSections.footer.shortInstructionSyntax'
        )}
      />

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.footer.examplesIntroduction', {
          footerInstructionCode,
        })}
      </Typography>

      <InstructionExamplesTable
        ariaLabel={t(
          'sections.advancedInstructions.childSections.footer.examplesTable.description'
        )}
        copyToClipboardSnackbarMessage={copyToClipboardSnackbarMessage}
        discardHeader={true}
        discardFooter={false}
        instructionHeader={t(
          'sections.advancedInstructions.childSections.footer.examplesTable.headers.instruction'
        )}
        resultHeader={t(
          'sections.advancedInstructions.childSections.footer.examplesTable.headers.result'
        )}
        rows={compiledInstructionExamples.map(({ block, instructionExample }) => ({
          block,
          instruction: instructionExample.instruction,
        }))}
      />
    </section>
  );
};

export default FooterSection;
