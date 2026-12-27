'use client';

import { useSnackbarContext } from '@/contexts/snackbar/snackbar-context';
import { EnqueueSnackbarAction } from '@/contexts/snackbar/snackbar-reducer';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import { FC, ReactElement, useCallback } from 'react';

export interface ChipCodeProps {
  code: string;
  copyButtonIcon?: ReactElement | null;
  snackbarMessage?: string;
}

const CHIP_CODE_COPY_BUTTON_CONTAINER_CLASS_NAME = 'ChipCode-copyButtonContainer';

const ChipCode: FC<ChipCodeProps> = ({ code, copyButtonIcon, snackbarMessage }) => {
  const { dispatchSnackbarAction } = useSnackbarContext();

  const isCopyable = snackbarMessage !== undefined;
  const showsCopyButton = isCopyable && !!copyButtonIcon;

  const handleCopyCodeAction = useCallback(async () => {
    if (!isCopyable) return;

    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return;
    }

    dispatchSnackbarAction(new EnqueueSnackbarAction({ message: snackbarMessage }));
  }, [code, dispatchSnackbarAction, isCopyable, snackbarMessage]);

  return (
    <Box
      component="span"
      sx={{
        position: 'relative',
        display: 'inline-block',
        fontSize: 'inherit',
        marginRight: showsCopyButton ? '2em' : null,
        [`&:hover .${CHIP_CODE_COPY_BUTTON_CONTAINER_CLASS_NAME}`]: {
          opacity: 1,
        },
      }}
    >
      <Chip
        component="code"
        size="small"
        label={code}
        onClick={isCopyable ? handleCopyCodeAction : undefined}
        sx={(theme) => ({
          fontFamily: theme.fontFamilies.monospace,
          fontSize: 'inherit',
          userSelect: 'auto',
        })}
      />

      {showsCopyButton && (
        <Box
          component="span"
          className={CHIP_CODE_COPY_BUTTON_CONTAINER_CLASS_NAME}
          sx={(theme) => ({
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: '-2em',
            opacity: 0,
            transition: theme.transitions.create(['opacity'], {
              duration: theme.transitions.duration.standard,
            }),
            '&:hover .MuiButtonBase-root': {
              transform: 'scale(1.2)',
            },
          })}
        >
          <IconButton
            onClick={handleCopyCodeAction}
            size="small"
            aria-hidden="true"
            tabIndex={-1}
            sx={(theme) => ({
              fontSize: 'inherit',
              transition: theme.transitions.create(['transform'], {
                duration: theme.transitions.duration.short,
              }),
            })}
          >
            {copyButtonIcon}
          </IconButton>
        </Box>
      )}
    </Box>
  );
};

export default ChipCode;
