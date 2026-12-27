import TablatureBlockSkeleton from '@/components/tablature/tablature-block-skeleton';
import TablatureTypographyObservations from '@/components/tablature/tablature-typography-observations';
import TablatureTypographyTitle from '@/components/tablature/tablature-typography-title';
import Skeleton from '@mui/material/Skeleton';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface TablatureSkeletonProps {
  hasObservations?: boolean;
  hasTitle?: boolean;
  numberOfBlocks: number;
  numberOfRowsPerBlock: number;
}

/** The placeholder of a tablature that is still being compiled. */
const TablatureSkeleton: FC<TablatureSkeletonProps> = ({
  hasObservations = false,
  hasTitle = false,
  numberOfBlocks,
  numberOfRowsPerBlock,
}) => {
  const t = useTranslations('tablature');

  return (
    <>
      {hasTitle && (
        <TablatureTypographyTitle>
          <Skeleton animation="wave" />
        </TablatureTypographyTitle>
      )}

      {hasObservations && (
        <TablatureTypographyObservations>
          <Skeleton animation="wave" />
        </TablatureTypographyObservations>
      )}

      {Array.from({ length: numberOfBlocks }, (_, blockIndex) => (
        <TablatureBlockSkeleton
          key={blockIndex}
          label={t('blockLabel', { blockNumber: blockIndex + 1 })}
          numberOfRows={numberOfRowsPerBlock}
        />
      ))}
    </>
  );
};

export default TablatureSkeleton;
