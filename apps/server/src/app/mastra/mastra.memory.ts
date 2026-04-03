import { Memory } from '@mastra/memory';

import { MastraStorage } from './mastra.storage';

export class MastraMemory extends Memory {
  constructor(storage: MastraStorage) {
    console.log('storage', storage);

    super({
      storage,
      options: {
        observationalMemory: true,
      },
    });
  }
}
