import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';

/** Placeholder until the Editor page is ported. */
export default function EditorPage() {
  const t = useTranslations('editor');

  return <Typography>{t('introduction.command')}</Typography>;
}
