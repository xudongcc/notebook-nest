import { EntityManager } from '@mikro-orm/postgresql';
import { EntityService } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';

import { SourceChunk } from './source-chunk.entity';

@Injectable()
export class SourceChunkService extends EntityService<SourceChunk> {
  constructor(protected readonly em: EntityManager) {
    super(SourceChunk, em);
  }
}
