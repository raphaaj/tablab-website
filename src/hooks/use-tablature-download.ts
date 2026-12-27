'use client';

import { requestTablaturePdf } from '@/lib/tablature-api/tablature-api';
import type { TablatureRequest } from '@/lib/tablature-request/tablature-request';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

const FILE_NAME = 'tablature.pdf';

// Kept out of the components because a download continues when the page that started it is gone,
// either to go to another one or to change the language, which replaces the whole page.
let isDownloading = false;
let handleFailure = () => {};
const listeners = new Set<() => void>();

/**
 * Reports failed downloads. It belongs in the layout, which is there on every page, so that a
 * failure is explained wherever the user is by then, in the language in use.
 */
export function useTablatureDownloadFailure(onFailure: () => void): void {
  useEffect(() => {
    handleFailure = onFailure;
  }, [onFailure]);
}

/** Downloads one tablature at a time as a PDF. */
export function useTablatureDownload(locale: string) {
  const download = useCallback(
    async (request: TablatureRequest) => {
      if (isDownloading) return;

      setIsDownloading(true);
      try {
        saveFile(await requestTablaturePdf(request, { locale }));
      } catch {
        handleFailure();
      } finally {
        setIsDownloading(false);
      }
    },
    [locale]
  );

  return {
    download,
    isDownloading: useSyncExternalStore(subscribe, getIsDownloading, getIsDownloadingOnServer),
  };
}

function setIsDownloading(value: boolean): void {
  isDownloading = value;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getIsDownloading(): boolean {
  return isDownloading;
}

function getIsDownloadingOnServer(): boolean {
  return false;
}

function saveFile(file: Blob): void {
  const url = URL.createObjectURL(file);

  const link = document.createElement('a');
  link.href = url;
  link.download = FILE_NAME;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}
