import { Module } from '@nestjs/common';

import { SourceModule } from '@/app/source/source.module';

import { SourceChunkService } from './source-chunk.service';

@Module({
  imports: [SourceModule],
  providers: [SourceChunkService],
  exports: [SourceChunkService],
})
export class SourceChunkModule {}
