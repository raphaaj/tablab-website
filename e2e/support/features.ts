import { readdirSync } from 'fs';
import { join } from 'path';

function availableFeatures(): string[] {
  return readdirSync(join(__dirname, '../features'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

export function selectedFeatures(): string[] {
  const available = availableFeatures();
  const requested = (process.env.E2E_FEATURES ?? '')
    .split(',')
    .map((feature) => feature.trim())
    .filter(Boolean);

  const unknown = requested.filter((feature) => !available.includes(feature));
  if (unknown.length) {
    throw new Error(
      `Unknown E2E_FEATURES: ${unknown.join(', ')}. Available: ${available.join(', ')}.`
    );
  }

  return requested.length ? requested : available;
}
