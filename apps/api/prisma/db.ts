import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import postgis from '@prisma/orm-extension-postgis/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './schema.d.js';
import contractJson from './schema.json' with { type: 'json' };
import { env } from '../src/config/env.js';

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url: env.DATABASE_URL,
  extensions: [postgis],

  poolOptions: {
    max: 5,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 30000,
  },
});
