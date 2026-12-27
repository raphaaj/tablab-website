import type { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/tablature-compiler';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { FC } from 'react';

export interface CompilationErrorItemProps {
  compilationError: TablatureInstructionCompilationError;
  first?: boolean;
  last?: boolean;
  /** Whether the instruction isn't a child of another one. */
  root?: boolean;
}

/** An invalid instruction and the reason, followed by its invalid child instructions. */
const CompilationErrorItem: FC<CompilationErrorItemProps> = ({
  compilationError: { children, instruction, message },
  first = false,
  last = false,
  root = false,
}) => {
  const hasChildren = children.length > 0;

  return (
    <>
      {root && first && <Divider component="li" />}

      <ListItem
        disableGutters
        disablePadding={!root}
        sx={root && (hasChildren || last) ? { pb: 0 } : undefined}
      >
        <ListItemText primary={instruction} secondary={message} />
      </ListItem>

      {hasChildren && (
        <ListItem
          disableGutters
          disablePadding={!root}
          sx={root ? { pt: 0, pb: last ? 0 : undefined } : undefined}
        >
          <List disablePadding dense sx={{ pl: 4 }}>
            {children.map((childError, childErrorIndex) => (
              <CompilationErrorItem key={childErrorIndex} compilationError={childError} />
            ))}
          </List>
        </ListItem>
      )}

      {root && !last && <Divider component="li" />}
    </>
  );
};

export default CompilationErrorItem;
