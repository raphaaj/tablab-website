import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import { FC, ReactNode } from 'react';

export type TablatureBlockAlignmentOption = 'left' | 'right' | 'center';

export interface TablatureBlockContainerProps {
  align?: TablatureBlockAlignmentOption;
  children?: ReactNode;
  disableGutters?: boolean;
  fullWidth?: boolean;
  label: string;
}

const TablatureBlockContainer: FC<TablatureBlockContainerProps> = ({
  align = 'center',
  children,
  disableGutters = false,
  fullWidth = true,
  label,
}) => {
  const marginLeft = align === 'left' ? 0 : 'auto';
  const marginRight = align === 'right' ? 0 : 'auto';

  return (
    <TableContainer sx={disableGutters ? {} : { marginBottom: '1rem' }}>
      <Table
        sx={{ width: fullWidth ? '100%' : 'auto', marginLeft, marginRight }}
        aria-label={label}
        size="small"
      >
        <TableBody>{children}</TableBody>
      </Table>
    </TableContainer>
  );
};

export default TablatureBlockContainer;
