import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Routers read configuration during module initialization. Prefer server values.
for (const file of ['../.env', '../../client/.env', '../../client/.env.local']) {
  dotenv.config({ path: fileURLToPath(new URL(file, import.meta.url)) });
}
