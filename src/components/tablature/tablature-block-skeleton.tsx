import TablatureBlockContainer from '@/components/tablature/tablature-block-container';
import TablatureBlockRowContainer from '@/components/tablature/tablature-block-row-container';
import TablatureTypographyContent from '@/components/tablature/tablature-typography-content';
import Skeleton from '@mui/material/Skeleton';
import { FC } from 'react';

export interface TablatureBlockSkeletonProps {
  label: string;
  numberOfRows: number;
}

const TablatureBlockSkeleton: FC<TablatureBlockSkeletonProps> = ({ label, numberOfRows }) => (
  <TablatureBlockContainer label={label}>
    {Array.from({ length: numberOfRows }, (_, rowIndex) => (
      <TablatureBlockRowContainer key={rowIndex} isLastRow={rowIndex === numberOfRows - 1}>
        <TablatureTypographyContent>
          <Skeleton animation="wave" />
        </TablatureTypographyContent>
      </TablatureBlockRowContainer>
    ))}
  </TablatureBlockContainer>
);

export default TablatureBlockSkeleton;
