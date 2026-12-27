import InstructionSyntaxPresentation from '@/components/common/instruction-syntax-presentation';
import Box from '@mui/material/Box';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

export interface InstructionSyntaxListProps {
  extendedInstructionSyntax: string;
  shortInstructionSyntax: string;
}

const InstructionSyntaxList: FC<InstructionSyntaxListProps> = ({
  extendedInstructionSyntax,
  shortInstructionSyntax,
}) => {
  const t = useTranslations('about');

  return (
    <Box component="ul">
      <li>
        {t('sections.advancedInstructions.introductionForInstructionSynatx.extended')}
        <InstructionSyntaxPresentation>{extendedInstructionSyntax}</InstructionSyntaxPresentation>
      </li>
      <li>
        {t('sections.advancedInstructions.introductionForInstructionSynatx.short')}
        <InstructionSyntaxPresentation>{shortInstructionSyntax}</InstructionSyntaxPresentation>
      </li>
    </Box>
  );
};

export default InstructionSyntaxList;
