import { ABOUT_SECTIONS } from '@/components/about/about-sections';
import AboutTableOfContents from '@/components/about/about-table-of-contents';
import { compileInstructionExamples } from '@/lib/instruction-examples-setup/compile-instruction-examples';
import AdvancedInstructionsSection from '@/components/about/sections/advanced-instructions-section';
import BasicInstructionSection from '@/components/about/sections/basic-instruction-section';
import BreakSection from '@/components/about/sections/break-section';
import FooterSection from '@/components/about/sections/footer-section';
import HeaderSection from '@/components/about/sections/header-section';
import IntroductionSection from '@/components/about/sections/introduction-section';
import MergeSection from '@/components/about/sections/merge-section';
import RepeatSection from '@/components/about/sections/repeat-section';
import SpacingSection from '@/components/about/sections/spacing-section';
import TablatureCompositionSection from '@/components/about/sections/tablature-composition-section';
import TechniquesSection from '@/components/about/sections/techniques-section';
import {
  getBasicInstructionExamplesSetup,
  getBasicInstructionWithTechniqueExamplesSetup,
  getFooterInstructionExamplesSetup,
  getHeaderInstructionExamplesSetup,
  getMergeInstructionExamplesSetup,
  getRepeatInstructionExamplesSetup,
  getSpacingInstructionExamplesSetup,
} from '@/lib/instruction-examples-setup/instruction-examples-setup';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import { getTranslations } from 'next-intl/server';
import { Fragment, ReactNode } from 'react';

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });

  const [
    basicInstructionExamples,
    basicInstructionWithTechniqueExamples,
    mergeInstructionExamples,
    repeatInstructionExamples,
    spacingInstructionExamples,
    headerInstructionExamples,
    footerInstructionExamples,
  ] = await Promise.all([
    compileInstructionExamples(getBasicInstructionExamplesSetup(), locale),
    compileInstructionExamples(getBasicInstructionWithTechniqueExamplesSetup(), locale),
    compileInstructionExamples(getMergeInstructionExamplesSetup(), locale),
    compileInstructionExamples(getRepeatInstructionExamplesSetup(), locale),
    compileInstructionExamples(getSpacingInstructionExamplesSetup(), locale),
    compileInstructionExamples(getHeaderInstructionExamplesSetup(), locale),
    compileInstructionExamples(getFooterInstructionExamplesSetup(), locale),
  ]);

  const tableOfContentsSections = ABOUT_SECTIONS.map(({ id, level, nameKey }) => ({
    id,
    level,
    label: t(nameKey),
  }));

  const sections: ReactNode[] = [
    <IntroductionSection key="introduction" />,
    <BasicInstructionSection
      key="basic-instruction"
      compiledInstructionExamples={basicInstructionExamples}
    />,
    <TechniquesSection
      key="techniques"
      compiledInstructionExamples={basicInstructionWithTechniqueExamples}
    />,
    <AdvancedInstructionsSection key="advanced-instructions" />,
    <MergeSection key="merge" compiledInstructionExamples={mergeInstructionExamples} />,
    <RepeatSection key="repeat" compiledInstructionExamples={repeatInstructionExamples} />,
    <BreakSection key="break" />,
    <SpacingSection key="spacing" compiledInstructionExamples={spacingInstructionExamples} />,
    <HeaderSection key="header" compiledInstructionExamples={headerInstructionExamples} />,
    <FooterSection key="footer" compiledInstructionExamples={footerInstructionExamples} />,
    <TablatureCompositionSection key="tablature-composition" />,
  ];

  return (
    <Grid container spacing={3}>
      <Grid size={{ md: 4, xl: 3 }} sx={{ display: { xs: 'none', md: 'block' } }}>
        <AboutTableOfContents sections={tableOfContentsSections} />
      </Grid>

      <Grid size={{ xs: 12, md: 8, xl: 9 }}>
        {sections.map((section, sectionIndex) => (
          <Fragment key={sectionIndex}>
            {sectionIndex > 0 && <Divider sx={{ my: 3 }} />}
            {section}
          </Fragment>
        ))}
      </Grid>
    </Grid>
  );
}
