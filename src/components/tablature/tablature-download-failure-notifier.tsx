'use client';

import { useShowSnackbar } from '@/contexts/snackbar/snackbar-provider';
import { useTablatureDownloadFailure } from '@/hooks/use-tablature-download';
import { useTranslations } from 'next-intl';
import { FC, useCallback } from 'react';

const TablatureDownloadFailureNotifier: FC = () => {
  const showSnackbar = useShowSnackbar();
  const t = useTranslations('editor.download.error');

  const notifyDownloadFailure = useCallback(() => {
    showSnackbar({ severity: 'error', title: t('title'), message: t('message') });
  }, [showSnackbar, t]);
  useTablatureDownloadFailure(notifyDownloadFailure);

  return null;
};

export default TablatureDownloadFailureNotifier;
