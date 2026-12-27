'use client';

import { useCallback, useEffect, useLayoutEffect as useReactLayoutEffect, useState } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useReactLayoutEffect : useEffect;

interface SpiedElementBoundingClientRectData {
  boundingClientRect: DOMRect;
  elementId: string;
}

/**
 * Tracks which of the given element ids is the closest one to the top of the viewport, so that a
 * table of contents can highlight the section currently being read.
 */
export function useScrollSpy(elementIdsToSpy: string[]): string | null {
  const [activeElementId, setActiveElementId] = useState<string | null>(null);

  const elementIdsKey = elementIdsToSpy.join(',');

  const syncActiveElementId = useCallback(() => {
    let activeElementCandidateData: SpiedElementBoundingClientRectData | null = null;
    let closestElementToEndOfPageCandidateData: SpiedElementBoundingClientRectData | null = null;

    for (const elementId of elementIdsKey.split(',')) {
      const spiedElement = document.getElementById(elementId);
      if (!spiedElement) continue;

      const spiedElementBoundingClientRectData = {
        boundingClientRect: spiedElement.getBoundingClientRect(),
        elementId,
      };

      if (
        !activeElementCandidateData ||
        Math.abs(spiedElementBoundingClientRectData.boundingClientRect.top) <
          Math.abs(activeElementCandidateData.boundingClientRect.top)
      ) {
        activeElementCandidateData = spiedElementBoundingClientRectData;
      }

      if (
        !closestElementToEndOfPageCandidateData ||
        spiedElementBoundingClientRectData.boundingClientRect.top >
          closestElementToEndOfPageCandidateData.boundingClientRect.top
      ) {
        closestElementToEndOfPageCandidateData = spiedElementBoundingClientRectData;
      }
    }

    const isPageScrollable =
      document.documentElement.scrollHeight > document.documentElement.clientHeight;
    // The heights are rounded but the scroll position isn't, so they may never match exactly.
    const isAtEndOfPage =
      isPageScrollable &&
      window.scrollY + document.documentElement.clientHeight >=
        document.documentElement.scrollHeight - 1;

    if (isAtEndOfPage) {
      activeElementCandidateData = closestElementToEndOfPageCandidateData;
    }

    setActiveElementId(activeElementCandidateData?.elementId ?? null);
  }, [elementIdsKey]);

  useIsomorphicLayoutEffect(syncActiveElementId, [syncActiveElementId]);

  useEffect(() => {
    window.addEventListener('resize', syncActiveElementId);
    window.addEventListener('scroll', syncActiveElementId);

    return () => {
      window.removeEventListener('resize', syncActiveElementId);
      window.removeEventListener('scroll', syncActiveElementId);
    };
  }, [syncActiveElementId]);

  return activeElementId;
}
