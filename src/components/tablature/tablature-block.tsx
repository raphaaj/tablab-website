import TablatureBlockContainer, {
  TablatureBlockAlignmentOption,
} from '@/components/tablature/tablature-block-container';
import TablatureBlockRowContainer from '@/components/tablature/tablature-block-row-container';
import TablatureTypographyContent from '@/components/tablature/tablature-typography-content';
import { addLabelToTablatureBlockRows } from '@/lib/tablature-row-label/tablature-row-label';
import { FC } from 'react';

export interface TablatureBlockProps {
  align?: TablatureBlockAlignmentOption;
  block: string[];
  borderless?: boolean;
  disableGutters?: boolean;
  discardFooter?: boolean;
  discardHeader?: boolean;
  fullWidth?: boolean;
  label: string;
}

const TablatureBlock: FC<TablatureBlockProps> = ({
  align,
  block,
  borderless,
  disableGutters = false,
  discardFooter = false,
  discardHeader = false,
  fullWidth,
  label,
}) => {
  const blockWithLabels = addLabelToTablatureBlockRows(block);

  return (
    <TablatureBlockContainer
      align={align}
      disableGutters={disableGutters}
      fullWidth={fullWidth}
      label={label}
    >
      {blockWithLabels.map((blockRowWithLabel, blockRowWithLabelIndex) => {
        if (blockRowWithLabelIndex === 0 && discardHeader) return null;
        if (blockRowWithLabelIndex + 1 === blockWithLabels.length && discardFooter) return null;

        return (
          <TablatureBlockRowContainer
            key={blockRowWithLabelIndex}
            isLastRow={blockRowWithLabelIndex === blockWithLabels.length - 1}
            borderless={borderless}
          >
            <TablatureTypographyContent sx={{ textAlign: 'center' }}>
              {blockRowWithLabel}
            </TablatureTypographyContent>
          </TablatureBlockRowContainer>
        );
      })}
    </TablatureBlockContainer>
  );
};

export default TablatureBlock;
