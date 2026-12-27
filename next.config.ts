import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  // CLAUDE.md is maintained by hand, so `next dev` must not create an AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  reactCompiler: true,
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
