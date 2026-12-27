import { useSnackbarContext } from '@/contexts/snackbar/snackbar-context';
import { EnqueueSnackbarAction } from '@/contexts/snackbar/snackbar-reducer';
import { useTablatureDownload } from '@/hooks/use-tablature-download';
import type { TablatureRequest } from '@/lib/tablature-request/tablature-request';
import SaveAltIcon from '@mui/icons-material/SaveAlt';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { useLocale, useTranslations } from 'next-intl';
import { FC, useCallback } from 'react';

export interface DownloadButtonProps {
  /** What was compiled, whatever is in the form since. */
  tablature: TablatureRequest;
}

const DownloadButton: FC<DownloadButtonProps> = ({ tablature }) => {
  const t = useTranslations('editor.download');
  const locale = useLocale();
  const { dispatchSnackbarAction } = useSnackbarContext();

  const notifyFailure = useCallback(() => {
    dispatchSnackbarAction(
      new EnqueueSnackbarAction({
        severity: 'error',
        title: t('error.title'),
        message: t('error.message'),
      })
    );
  }, [dispatchSnackbarAction, t]);
  const { download, isDownloading } = useTablatureDownload(locale, notifyFailure);

  const handleClick = () => {
    // The rest of a compiled tablature would be refused as unknown fields.
    const { initialSpacing, instructions, numberOfStrings, observations, title } = tablature;
    download({ initialSpacing, instructions, numberOfStrings, observations, title });
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <Button
        variant="contained"
        color="secondary"
        endIcon={<SaveAltIcon />}
        disabled={isDownloading}
        onClick={handleClick}
      >
        {t('label')}
      </Button>
      {isDownloading && (
        <CircularProgress
          size={20}
          thickness={5}
          sx={{
            color: 'secondary.contrastText',
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginTop: '-10px',
            marginLeft: '-10px',
          }}
        />
      )}
    </Box>
  );
};

export default DownloadButton;
