import TypographyFontMonospace from '@/components/common/typography-font-monospace';
import { TypographyProps } from '@mui/material/Typography';
import { FC } from 'react';

export type TablatureTypographyContentProps = TypographyProps<'pre'>;

const TablatureTypographyContent: FC<TablatureTypographyContentProps> = (props) => (
  <TypographyFontMonospace variant="body1" component="pre" {...props} />
);

export default TablatureTypographyContent;
