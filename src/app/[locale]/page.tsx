import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';

/** Placeholder until the Home page is ported. */
export default function HomePage() {
  const t = useTranslations('home');

  return <Typography variant="h4">{t('title')}</Typography>;
}
