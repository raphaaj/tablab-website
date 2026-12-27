import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import InstructionSyntaxList from '@/components/about/instruction-syntax-list';
import ChipCode from '@/components/common/chip-code';
import SectionHeading from '@/components/common/section-heading';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

const BreakSection: FC = () => {
  const t = useTranslations('about');

  const copyToClipboardSnackbarMessage = t('actions.copyToClipboard.snackbarMessage');
  const breakInstructionCode = () => (
    <ChipCode code="break" snackbarMessage={copyToClipboardSnackbarMessage} />
  );

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.break} level={1}>
        {t('sections.advancedInstructions.childSections.break.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.advancedInstructions.childSections.break.introduction', {
          breakInstructionCode,
        })}
      </Typography>

      <InstructionSyntaxList
        extendedInstructionSyntax={t(
          'sections.advancedInstructions.childSections.break.extendedInstructionSyntax'
        )}
        shortInstructionSyntax={t(
          'sections.advancedInstructions.childSections.break.shortInstructionSyntax'
        )}
      />
    </section>
  );
};

export default BreakSection;
