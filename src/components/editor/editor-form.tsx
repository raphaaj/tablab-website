import { useStateAcrossLanguages } from '@/hooks/use-state-across-languages';
import CreateIcon from '@mui/icons-material/Create';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import { useTranslations } from 'next-intl';
import { FC, SubmitEventHandler } from 'react';

export interface EditorFormValues {
  initialSpacing: number;
  instructions: string;
  numberOfStrings: number;
  observations: string;
  title: string;
}

export const DEFAULT_EDITOR_FORM_VALUES: EditorFormValues = {
  initialSpacing: 3,
  instructions: '',
  numberOfStrings: 6,
  observations: '',
  title: '',
};

const NUMBER_OF_STRINGS_OPTIONS = range(4, 12);
const INITIAL_SPACING_OPTIONS = range(1, 15);

function range(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

export interface EditorFormProps {
  instructionsError: string | null;
  isCompiling: boolean;
  onChange: (changedValues: Partial<EditorFormValues>) => void;
  onSubmit: () => void;
  values: EditorFormValues;
}

const EditorForm: FC<EditorFormProps> = ({
  instructionsError,
  isCompiling,
  onChange,
  onSubmit,
  values,
}) => {
  const t = useTranslations('editor.form');

  const [showAdvancedOptions, setShowAdvancedOptions] = useStateAcrossLanguages(
    'editor-advanced-options',
    false
  );
  const advancedOptionsLabel = showAdvancedOptions
    ? t('controls.advancedOptions.hideLabel')
    : t('controls.advancedOptions.showLabel');

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <TextField
        id="instructions-input"
        label={t('fields.instructions.label')}
        multiline
        fullWidth
        required
        minRows={4}
        value={values.instructions}
        onChange={(event) => onChange({ instructions: event.target.value })}
        error={instructionsError !== null}
        helperText={instructionsError}
        variant="filled"
        margin="normal"
        slotProps={{ htmlInput: { readOnly: isCompiling, spellCheck: 'false' } }}
        sx={(theme) => ({
          '& .MuiInputBase-input': { fontFamily: theme.fontFamilies.monospace },
        })}
      />

      <Collapse in={showAdvancedOptions} timeout="auto" unmountOnExit>
        <TextField
          id="title-input"
          label={t('fields.title.label')}
          fullWidth
          value={values.title}
          onChange={(event) => onChange({ title: event.target.value })}
          variant="filled"
          margin="normal"
          slotProps={{ htmlInput: { readOnly: isCompiling } }}
        />

        <TextField
          id="observations-input"
          label={t('fields.observations.label')}
          multiline
          fullWidth
          value={values.observations}
          onChange={(event) => onChange({ observations: event.target.value })}
          variant="filled"
          margin="normal"
          slotProps={{ htmlInput: { readOnly: isCompiling } }}
        />

        <Grid container columnSpacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              id="number-of-strings-input"
              select
              fullWidth
              required
              label={t('fields.numberOfStrings.label')}
              value={values.numberOfStrings}
              onChange={(event) => onChange({ numberOfStrings: Number(event.target.value) })}
              variant="filled"
              margin="normal"
              slotProps={{ select: { readOnly: isCompiling } }}
            >
              {NUMBER_OF_STRINGS_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              id="initial-spacing-input"
              select
              fullWidth
              required
              label={t('fields.initialSpacing.label')}
              value={values.initialSpacing}
              onChange={(event) => onChange({ initialSpacing: Number(event.target.value) })}
              variant="filled"
              margin="normal"
              slotProps={{ select: { readOnly: isCompiling } }}
            >
              {INITIAL_SPACING_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Collapse>

      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        <Tooltip title={advancedOptionsLabel} arrow>
          <IconButton
            onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
            aria-expanded={showAdvancedOptions}
            aria-label={advancedOptionsLabel}
          >
            {showAdvancedOptions ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Tooltip>

        {isCompiling ? (
          <CircularProgress sx={{ margin: 0, padding: '0.5rem' }} />
        ) : (
          <Tooltip title={t('controls.compile.label')} arrow>
            <IconButton aria-label={t('controls.compile.label')} color="primary" type="submit">
              <CreateIcon />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </form>
  );
};

export default EditorForm;
