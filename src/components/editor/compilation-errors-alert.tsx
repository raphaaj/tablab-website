import CompilationErrorItem from '@/components/editor/compilation-error-item';
import type { TablatureInstructionCompilationError } from '@/lib/tablature-compiler/tablature-compiler';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import List from '@mui/material/List';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface CompilationErrorsAlertProps {
  compilationErrors: TablatureInstructionCompilationError[];
}

const CompilationErrorsAlert: FC<CompilationErrorsAlertProps> = ({ compilationErrors }) => {
  const t = useTranslations('editor');

  return (
    <Alert
      severity="warning"
      icon={false}
      sx={{ width: '100%', '& .MuiAlert-message': { width: '100%' } }}
    >
      <AlertTitle sx={{ display: 'flex', mb: 2 }}>
        <WarningAmberIcon sx={{ color: 'warning.light', mr: 1, fontSize: 22 }} />
        {t('compilation.errors.invalidInstructions.title')}
      </AlertTitle>

      <List disablePadding>
        {compilationErrors.map((compilationError, compilationErrorIndex) => (
          <CompilationErrorItem
            key={compilationErrorIndex}
            compilationError={compilationError}
            root
            first={compilationErrorIndex === 0}
            last={compilationErrorIndex === compilationErrors.length - 1}
          />
        ))}
      </List>
    </Alert>
  );
};

export default CompilationErrorsAlert;
