/* eslint-disable @typescript-eslint/no-var-requires */
const { i18n } = require('./next-i18next.config');

/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  eslint: {
    dirs: ['src', 'tests', 'e2e', 'playwright.config.ts'],
  },
  i18n,
  images: {
    domains: ['dummyimage.com'],
  },
};
