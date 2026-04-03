import { Module } from '@nestjs/common';

import { NotebookModule } from '@/app/notebook/notebook.module';
import { SourceModule } from '@/app/source/source.module';

import { NotebookSourceService } from './notebook-source.service';

@Module({
  imports: [NotebookModule, SourceModule],
  providers: [NotebookSourceService],
  exports: [NotebookSourceService],
})
export class NotebookSourceModule {}
