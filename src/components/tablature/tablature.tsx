import TablatureBlock from '@/components/tablature/tablature-block';
import TablatureTypographyObservations from '@/components/tablature/tablature-typography-observations';
import TablatureTypographyTitle from '@/components/tablature/tablature-typography-title';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface TablatureProps {
  blocks: string[][];
  observations?: string | null;
  title?: string | null;
}

const Tablature: FC<TablatureProps> = ({ blocks, observations, title }) => {
  const t = useTranslations('tablature');

  return (
    <>
      {!!title && <TablatureTypographyTitle>{title}</TablatureTypographyTitle>}

      {!!observations && (
        <TablatureTypographyObservations>{observations}</TablatureTypographyObservations>
      )}

      {blocks.map((block, blockIndex) => (
        <TablatureBlock
          key={blockIndex}
          block={block}
          label={t('blockLabel', { blockNumber: blockIndex + 1 })}
        />
      ))}
    </>
  );
};

export default Tablature;
