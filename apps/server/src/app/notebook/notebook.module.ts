import { Module } from '@nestjs/common';

import { NotebookResolver } from './notebook.resolver';
import { NotebookService } from './notebook.service';

@Module({
  providers: [NotebookResolver, NotebookService],
  exports: [NotebookService],
})
export class NotebookModule {}
