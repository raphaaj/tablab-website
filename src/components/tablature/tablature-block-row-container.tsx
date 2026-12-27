import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { FC, ReactNode } from 'react';

export interface TablatureBlockRowContainerProps {
  borderless?: boolean;
  children?: ReactNode;
  isLastRow: boolean;
}

const TablatureBlockRowContainer: FC<TablatureBlockRowContainerProps> = ({
  borderless = false,
  children,
  isLastRow,
}) => {
  const borderBottom = borderless || isLastRow ? 'none' : undefined;

  return (
    <TableRow>
      <TableCell sx={{ borderBottom }}>{children}</TableCell>
    </TableRow>
  );
};

export default TablatureBlockRowContainer;
