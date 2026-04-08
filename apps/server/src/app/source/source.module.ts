import { BullModule } from '@nest-boot/bullmq';
import { Module } from '@nestjs/common';

import { SOURCE_QUEUE_NAME } from './source.constants';
import { SourceResolver } from './source.resolver';
import { SourceService } from './source.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: SOURCE_QUEUE_NAME,
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: false,
      },
    }),
  ],
  providers: [SourceResolver, SourceService],
  exports: [SourceService],
})
export class SourceModule {}
