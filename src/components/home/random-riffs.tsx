'use client';

import TablatureBlock from '@/components/tablature/tablature-block';
import { pickRandomIndexes } from '@/lib/riffs/riffs-choice';
import Grid from '@mui/material/Grid';
import { useTranslations } from 'next-intl';
import { FC, useState, useSyncExternalStore } from 'react';

const NUMBER_OF_RIFFS = 3;

/**
 * Holds the riffs chosen for one visit. The choice is made on subscription, which happens only in
 * the browser and after hydration, so rendering stays pure and matches the prerendered page.
 */
function createRiffsChoice(numberOfAvailableRiffs: number) {
  let chosenIndexes: number[] | null = null;

  return {
    getChosenIndexes: () => chosenIndexes,
    subscribe: (notifyChange: () => void) => {
      chosenIndexes ??= pickRandomIndexes(numberOfAvailableRiffs, NUMBER_OF_RIFFS);
      notifyChange();
      return () => {};
    },
  };
}

const getChosenIndexesOnServer = () => null;

export interface RandomRiffsProps {
  /** The blocks of each available riff. */
  riffs: string[][][];
}

const RandomRiffs: FC<RandomRiffsProps> = ({ riffs }) => {
  const t = useTranslations('tablature');

  const [riffsChoice] = useState(() => createRiffsChoice(riffs.length));
  const chosenIndexes = useSyncExternalStore(
    riffsChoice.subscribe,
    riffsChoice.getChosenIndexes,
    getChosenIndexesOnServer
  );

  // Until the choice is made, the first riffs reserve the space without being visible. All riffs
  // have the same height, so the page doesn't move when the chosen ones appear.
  const riffsToRender = chosenIndexes
    ? chosenIndexes.map((index) => riffs[index])
    : riffs.slice(0, NUMBER_OF_RIFFS);

  return riffsToRender.map((blocks, riffIndex) => (
    <Grid key={riffIndex} size={12} sx={{ visibility: chosenIndexes ? 'visible' : 'hidden' }}>
      {blocks.map((block, blockIndex) => (
        <TablatureBlock
          key={blockIndex}
          block={block}
          label={t('blockLabel', { blockNumber: blockIndex + 1 })}
          fullWidth={false}
        />
      ))}
    </Grid>
  ));
};

export default RandomRiffs;
