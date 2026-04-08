import { RequiredEntityData } from '@mikro-orm/core';
import { EntityManager } from '@mikro-orm/postgresql';
import { InjectQueue } from '@nest-boot/bullmq';
import { EntityService } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

import { SOURCE_QUEUE_NAME } from './source.constants';
import { Source } from './source.entity';
import { SourceQueueJob } from './types/source-queue-job.type';

@Injectable()
export class SourceService extends EntityService<Source> {
  constructor(
    protected readonly em: EntityManager,
    @InjectQueue(SOURCE_QUEUE_NAME)
    private readonly sourceQueue: Queue<SourceQueueJob>,
  ) {
    super(Source, em);
  }

  async create(data: RequiredEntityData<Source>): Promise<Source> {
    // 1. 调用基类原生的写入落库方法
    const source = await super.create(data);

    await this.sourceQueue.add(
      'process',
      {
        sourceId: source.id,
      },
      {
        jobId: `source-${source.id}`,
      },
    );

    return source;
  }
}
