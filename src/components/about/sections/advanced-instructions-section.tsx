import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import SectionHeading from '@/components/common/section-heading';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

const AdvancedInstructionsSection: FC = () => {
  const t = useTranslations('about');

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.advancedInstructions} level={0}>
        {t('sections.advancedInstructions.name')}
      </SectionHeading>

      <Typography>{t('sections.advancedInstructions.introduction')}</Typography>

      <Box component="ul" sx={{ '& li:not(:last-child)': { marginBottom: 0.5 } }}>
        <li>{t('sections.advancedInstructions.extendedCapabilities.newNotes')};</li>
        <li>{t('sections.advancedInstructions.extendedCapabilities.writingMadeEasy')};</li>
        <li>{t('sections.advancedInstructions.extendedCapabilities.formatAndCustomization')};</li>
        <li>{t('sections.advancedInstructions.extendedCapabilities.sections')}.</li>
      </Box>
    </section>
  );
};

export default AdvancedInstructionsSection;
