import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import SectionHeading from '@/components/common/section-heading';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

const IntroductionSection: FC = () => {
  const t = useTranslations('about');

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.introduction} level={0}>
        {t('sections.introduction.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>{t('sections.introduction.introduction')}</Typography>
    </section>
  );
};

export default IntroductionSection;
