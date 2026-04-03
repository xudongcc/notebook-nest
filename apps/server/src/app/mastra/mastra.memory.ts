import { Memory } from '@mastra/memory';

import { MastraStorage } from './mastra.storage';

export class MastraMemory extends Memory {
  constructor(storage: MastraStorage) {
    super({
      storage,
      options: {
        observationalMemory: true,
      },
    });
  }
}
