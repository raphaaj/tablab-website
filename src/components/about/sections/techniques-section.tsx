import { ABOUT_SECTION_IDS } from '@/components/about/about-sections';
import { CompiledInstructionExample } from '@/lib/instruction-examples-setup/compile-instruction-examples';
import InstructionExamplesTable from '@/components/about/instruction-examples-table';
import TablatureTechniqueName from '@/components/about/tablature-technique-name';
import InstructionSyntaxPresentation from '@/components/common/instruction-syntax-presentation';
import SectionHeading from '@/components/common/section-heading';
import { BasicInstructionWithTechniqueExample } from '@/lib/instruction-examples-setup/instruction-examples-setup';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface TechniquesSectionProps {
  compiledInstructionExamples: CompiledInstructionExample<BasicInstructionWithTechniqueExample>[];
}

const TechniquesSection: FC<TechniquesSectionProps> = ({ compiledInstructionExamples }) => {
  const t = useTranslations('about');
  const tInstructionExamples = useTranslations('instruction-examples');

  const techniqueNameLanguageTag = tInstructionExamples('techniques.languageTagForTechniqueName');

  const rows = compiledInstructionExamples.map(({ block, instructionExample }) => ({
    block,
    instruction: instructionExample.instruction,
    description: (
      <TablatureTechniqueName lang={techniqueNameLanguageTag}>
        {tInstructionExamples(
          `techniques.techniqueTypeToTechniqueName.${instructionExample.techniqueType}`
        )}
      </TablatureTechniqueName>
    ),
  }));

  return (
    <section>
      <SectionHeading id={ABOUT_SECTION_IDS.techniques} level={1}>
        {t('sections.basicInstruction.childSections.techniques.name')}
      </SectionHeading>

      <Typography sx={{ mb: 2 }}>
        {t.rich('sections.basicInstruction.childSections.techniques.introduction', {
          tablatureTechniqueName: (chunks) => (
            <TablatureTechniqueName lang={techniqueNameLanguageTag}>
              {chunks}
            </TablatureTechniqueName>
          ),
        })}
      </Typography>

      <InstructionSyntaxPresentation>
        {t('sections.basicInstruction.childSections.techniques.instructionSyntax')}
      </InstructionSyntaxPresentation>

      <Typography sx={{ mb: 2 }}>
        {t('sections.basicInstruction.childSections.techniques.examplesIntroduction')}
      </Typography>

      <InstructionExamplesTable
        ariaLabel={t(
          'sections.basicInstruction.childSections.techniques.examplesTable.description'
        )}
        copyToClipboardSnackbarMessage={t('actions.copyToClipboard.snackbarMessage')}
        descriptionBeforeInstruction
        descriptionHeader={t(
          'sections.basicInstruction.childSections.techniques.examplesTable.headers.technique'
        )}
        instructionHeader={t(
          'sections.basicInstruction.childSections.techniques.examplesTable.headers.instruction'
        )}
        resultHeader={t(
          'sections.basicInstruction.childSections.techniques.examplesTable.headers.result'
        )}
        rows={rows}
      />

      <Alert severity="warning">
        <Typography sx={{ mb: 1 }}>
          {t(
            'sections.basicInstruction.childSections.techniques.relevantObservations.useOfOtherTechniques'
          )}
        </Typography>

        <Typography>
          {t(
            'sections.basicInstruction.childSections.techniques.relevantObservations.motivationToUseOtherTechniques'
          )}
        </Typography>
      </Alert>
    </section>
  );
};

export default TechniquesSection;
