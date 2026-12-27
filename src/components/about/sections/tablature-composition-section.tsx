import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import LocalizedLinkButton from '@/components/common/localized-link-button';
import SectionHeading from '@/components/common/section-heading';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

const TablatureCompositionSection: FC = () => {
  const t = useTranslations('about');

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.tablatureComposition} level={0}>
        {t('sections.tablatureComposition.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>{t('sections.tablatureComposition.introduction')}</Typography>

      <Box sx={{ textAlign: 'center' }}>
        <LocalizedLinkButton variant="contained" color="secondary" size="large" href="/editor">
          {t('sections.tablatureComposition.actions.goToEditor.label')}
        </LocalizedLinkButton>
      </Box>
    </section>
  );
};

export default TablatureCompositionSection;
