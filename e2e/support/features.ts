import { readdirSync } from 'fs';
import { join } from 'path';

/** Each folder in `e2e/features` is a feature, so adding one needs no other change. */
function availableFeatures(): string[] {
  return readdirSync(join(__dirname, '../features'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

/** The features listed in `E2E_FEATURES` (comma-separated), or all of them when it is empty. */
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
