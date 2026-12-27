import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  // CLAUDE.md is maintained by hand, so `next dev` must not create an AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The PDF fonts are read at run time, which the build can't always tell by itself.
  outputFileTracingIncludes: {
    '/api/tablature/download': [
      './src/fonts/Gloria_Hallelujah/GloriaHallelujah-Regular.ttf',
      './src/fonts/Montserrat/static/Montserrat-Regular.ttf',
      './src/fonts/Source_Code_Pro/static/SourceCodePro-Regular.ttf',
    ],
  },
  reactCompiler: true,
  // It loads files of its own package at run time, which doesn't work once bundled.
  serverExternalPackages: ['pdfkit'],
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
