import TablatureBlock from '@/components/tablature/tablature-block';
import ChipCode from '@/components/common/chip-code';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { FC, ReactNode } from 'react';

const COPY_BUTTON_ICON = <ContentCopyIcon fontSize="inherit" />;

const LAST_ROW_SX = { '& .MuiTableCell-root': { borderBottomWidth: 0 } };

export interface InstructionExampleRow {
  block: string[];
  description?: ReactNode;
  instruction: string;
}

export interface InstructionExamplesTableProps {
  ariaLabel: string;
  copyToClipboardSnackbarMessage: string;
  descriptionBeforeInstruction?: boolean;
  descriptionHeader?: string;
  disableBottomMargin?: boolean;
  discardFooter?: boolean;
  discardHeader?: boolean;
  instructionHeader: string;
  resultHeader: string;
  rows: InstructionExampleRow[];
}

const InstructionExamplesTable: FC<InstructionExamplesTableProps> = ({
  ariaLabel,
  copyToClipboardSnackbarMessage,
  descriptionBeforeInstruction = false,
  descriptionHeader,
  disableBottomMargin = false,
  discardFooter = true,
  discardHeader = true,
  instructionHeader,
  resultHeader,
  rows,
}) => {
  const hasDescriptionColumn = descriptionHeader !== undefined;

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={disableBottomMargin ? undefined : { mb: 2 }}
    >
      <Table aria-label={ariaLabel}>
        <TableHead>
          <TableRow>
            {hasDescriptionColumn && descriptionBeforeInstruction && (
              <TableCell>{descriptionHeader}</TableCell>
            )}
            <TableCell>{instructionHeader}</TableCell>
            {hasDescriptionColumn && !descriptionBeforeInstruction && (
              <TableCell>{descriptionHeader}</TableCell>
            )}
            <TableCell>{resultHeader}</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow key={rowIndex} sx={rowIndex + 1 === rows.length ? LAST_ROW_SX : undefined}>
              {hasDescriptionColumn && descriptionBeforeInstruction && (
                <TableCell>{row.description}</TableCell>
              )}

              <TableCell>
                <ChipCode
                  code={row.instruction}
                  copyButtonIcon={COPY_BUTTON_ICON}
                  snackbarMessage={copyToClipboardSnackbarMessage}
                />
              </TableCell>

              {hasDescriptionColumn && !descriptionBeforeInstruction && (
                <TableCell>{row.description}</TableCell>
              )}

              <TableCell>
                <TablatureBlock
                  align="left"
                  borderless
                  disableGutters
                  discardHeader={discardHeader}
                  discardFooter={discardFooter}
                  fullWidth={false}
                  label=""
                  block={row.block}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default InstructionExamplesTable;
