import 'dotenv/config';

import { defineConfig } from '@mikro-orm/postgresql';
import { loadConfigFromEnv } from '@nest-boot/mikro-orm';

export default async () => {
  return defineConfig({
    ...((await loadConfigFromEnv()) as any),
    schemaGenerator: {
      ignoreSchema: ['auth', 'mastra'],
    },
  });
};
