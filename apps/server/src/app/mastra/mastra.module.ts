import { Module } from '@nestjs/common';

import { AiSdkModule } from '../ai-sdk/ai-sdk.module';
import { NotebookModule } from '../notebook/notebook.module';
import { NotebookSourceModule } from '../notebook-source/notebook-source.module';
import { SourceModule } from '../source/source.module';
import { SourceChunkModule } from '../source-chunk/source-chunk.module';
import { NotebookAgent } from './agents/notebook.agent';
import { MastraMemory } from './mastra.memory';
import { MastraService } from './mastra.service';
import { MastraStorage } from './mastra.storage';
import { SourceProcessWorkflowProvider } from './workflows/source-process.workflow';

@Module({
  imports: [
    AiSdkModule,
    SourceModule,
    SourceChunkModule,
    NotebookModule,
    NotebookSourceModule,
  ],
  providers: [
    MastraStorage,
    MastraMemory,
    MastraService,
    NotebookAgent,
    SourceProcessWorkflowProvider,
  ],
  exports: [MastraService, NotebookAgent],
})
export class MastraModule {}
