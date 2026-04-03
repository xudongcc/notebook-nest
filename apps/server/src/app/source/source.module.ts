import { Module } from '@nestjs/common';

import { SourceResolver } from './source.resolver';
import { SourceService } from './source.service';

@Module({
  providers: [SourceResolver, SourceService],
  exports: [SourceService],
})
export class SourceModule {}
