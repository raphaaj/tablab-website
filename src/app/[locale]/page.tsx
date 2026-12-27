import LocalizedLinkButton from '@/components/common/localized-link-button';
import RandomRiffs from '@/components/home/random-riffs';
import { compileRiffs, RIFFS_INSTRUCTIONS } from '@/lib/riffs/riffs';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getTranslations } from 'next-intl/server';

export default async function HomePage() {
  const t = await getTranslations('home');
  const riffs = await compileRiffs(RIFFS_INSTRUCTIONS);

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <Grid container sx={{ textAlign: 'center', justifyContent: 'center' }}>
          <Grid size={{ xs: 12, md: 9, xl: 6 }}>
            <Typography variant="h3" component="h1" gutterBottom>
              {t('title')}
            </Typography>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('description')}
            </Typography>
            <Stack spacing={2} sx={{ mt: 3, alignItems: 'center' }}>
              <LocalizedLinkButton
                href="/editor"
                variant="contained"
                color="secondary"
                size="large"
              >
                {t('actions.goToEditor.label')}
              </LocalizedLinkButton>
              <LocalizedLinkButton href="/about" variant="outlined" color="primary" size="large">
                {t('actions.goToAbout.label')}
              </LocalizedLinkButton>
            </Stack>
          </Grid>
        </Grid>
      </Grid>

      <Grid size={12}>
        <Divider variant="middle" />
      </Grid>

      <RandomRiffs riffs={riffs} />
    </Grid>
  );
}
