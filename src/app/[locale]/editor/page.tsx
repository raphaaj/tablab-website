import Editor from '@/components/editor/editor';
import { getPathname } from '@/i18n/navigation';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useLocale, useTranslations } from 'next-intl';

export default function EditorPage() {
  const t = useTranslations('editor');
  const locale = useLocale();

  return (
    <Editor>
      <Typography sx={{ mb: 1 }}>{t('introduction.command')}</Typography>

      <Typography sx={{ mb: 2 }}>
        {t.rich('introduction.instructionsGuide', {
          guideLink: (chunks) => (
            <MuiLink href={getPathname({ href: '/about', locale })} target="_blank" rel="noopener">
              {chunks}
            </MuiLink>
          ),
        })}
      </Typography>
    </Editor>
  );
}
