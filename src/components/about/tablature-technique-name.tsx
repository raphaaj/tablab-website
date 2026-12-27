import Box from '@mui/material/Box';
import { FC, ReactNode } from 'react';

export interface TablatureTechniqueNameProps {
  children?: ReactNode;
  lang?: string;
}

const TablatureTechniqueName: FC<TablatureTechniqueNameProps> = ({ children, lang }) => (
  <Box component="span" lang={lang} sx={{ fontStyle: 'italic' }}>
    {children}
  </Box>
);

export default TablatureTechniqueName;
