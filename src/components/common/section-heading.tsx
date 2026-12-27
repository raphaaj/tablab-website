import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { FC, ReactNode } from 'react';

export type SectionHeadingLevel = 0 | 1;

export interface SectionHeadingProps {
  children?: ReactNode;
  id: string;
  level: SectionHeadingLevel;
}

const LEVEL_TO_TYPOGRAPHY_VARIANT: Record<SectionHeadingLevel, 'h4' | 'h5'> = {
  0: 'h4',
  1: 'h5',
};

const SectionHeading: FC<SectionHeadingProps> = ({ children, id, level }) => (
  <Typography variant={LEVEL_TO_TYPOGRAPHY_VARIANT[level]} sx={{ mb: 2 }}>
    <MuiLink
      sx={{ fontWeight: 'fontWeightBold', pt: 2 }}
      color="inherit"
      underline="none"
      href={`#${id}`}
      id={id}
    >
      {children}
    </MuiLink>
  </Typography>
);

export default SectionHeading;
