'use client';

import CompilationErrorsAlert from '@/components/editor/compilation-errors-alert';
import DownloadButton from '@/components/editor/download-button';
import EditorForm, {
  DEFAULT_EDITOR_FORM_VALUES,
  EditorFormValues,
} from '@/components/editor/editor-form';
import { getRowsLengthToFit } from '@/lib/rows-length/rows-length';
import Tablature from '@/components/tablature/tablature';
import TablatureSkeleton from '@/components/tablature/tablature-skeleton';
import { useStateAcrossLanguages } from '@/hooks/use-state-across-languages';
import { useTablatureCompilation } from '@/hooks/use-tablature-compilation';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { useLocale, useTranslations } from 'next-intl';
import { FC, ReactNode, useRef } from 'react';

const NUMBER_OF_PLACEHOLDER_BLOCKS = 3;

export interface EditorProps {
  /** What is shown above the form. */
  children?: ReactNode;
}

const Editor: FC<EditorProps> = ({ children }) => {
  const t = useTranslations('editor');
  const locale = useLocale();

  const resultRef = useRef<HTMLDivElement | null>(null);

  const [values, setValues] = useStateAcrossLanguages(
    'editor-form-values',
    DEFAULT_EDITOR_FORM_VALUES
  );
  const [isMissingInstructions, setIsMissingInstructions] = useStateAcrossLanguages(
    'editor-missing-instructions',
    false
  );
  const { compilation, compile, reset } = useTablatureCompilation(locale);

  let instructionsError: string | null = null;
  if (isMissingInstructions) {
    instructionsError = t('form.fields.instructions.errors.required');
  } else if (compilation.status === 'invalid') {
    instructionsError = t('form.fields.instructions.errors.invalid');
  }

  const handleChange = (changedValues: Partial<EditorFormValues>) => {
    setValues((currentValues) => ({ ...currentValues, ...changedValues }));
  };

  const handleSubmit = () => {
    const instructions = values.instructions.trim();

    setIsMissingInstructions(!instructions);
    if (!instructions) {
      reset();
      return;
    }

    compile({
      initialSpacing: values.initialSpacing,
      instructions,
      numberOfStrings: values.numberOfStrings,
      observations: values.observations.trim(),
      rowsLength: getRowsLengthToFit(resultRef.current?.offsetWidth ?? 0, values.numberOfStrings),
      title: values.title.trim(),
    });
  };

  return (
    <Grid container rowSpacing={3} sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, xl: 10 }}>
        {children}

        <EditorForm
          instructionsError={instructionsError}
          isCompiling={compilation.status === 'compiling'}
          onChange={handleChange}
          onSubmit={handleSubmit}
          values={values}
        />
      </Grid>

      <Grid size={12} ref={resultRef}>
        {compilation.status === 'compiling' && (
          <TablatureSkeleton
            hasTitle={!!values.title}
            hasObservations={!!values.observations}
            numberOfBlocks={NUMBER_OF_PLACEHOLDER_BLOCKS}
            numberOfRowsPerBlock={values.numberOfStrings + 2}
          />
        )}

        {compilation.status === 'compiled' && (
          <>
            <Tablature
              blocks={compilation.tablature.tablature}
              observations={compilation.tablature.observations}
              title={compilation.tablature.title}
            />
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
              <DownloadButton compiledTablature={compilation.tablature} />
            </Box>
          </>
        )}

        {compilation.status === 'invalid' && (
          <CompilationErrorsAlert compilationErrors={compilation.compilationErrors} />
        )}

        {compilation.status === 'failed' && (
          <Alert severity="error">
            <AlertTitle>{t('compilation.errors.general.title')}</AlertTitle>
            {t('compilation.errors.general.message')}
          </Alert>
        )}
      </Grid>
    </Grid>
  );
};

export default Editor;
