import { Mastra } from '@mastra/core';
import { PinoLogger } from '@mastra/loggers';
import {
  DefaultExporter,
  Observability,
  SensitiveDataFilter,
} from '@mastra/observability';
import { Injectable } from '@nestjs/common';

import { NotebookAgent } from './agents/notebook.agent';
import { MastraStorage } from './mastra.storage';
import { SourceProcessWorkflowProvider } from './workflows/source-process.workflow';

@Injectable()
export class MastraService extends Mastra {
  constructor(
    storage: MastraStorage,
    notebookAgent: NotebookAgent,
    sourceProcessWorkflowProvider: SourceProcessWorkflowProvider,
  ) {
    const sourceProcessWorkflow = sourceProcessWorkflowProvider.workflow;

    super({
      agents: { notebookAgent },
      workflows: { sourceProcessWorkflow },
      storage,
      logger: new PinoLogger({
        name: 'Mastra',
        level: 'info',
      }),
      observability: new Observability({
        configs: {
          default: {
            serviceName: 'mastra',
            exporters: [new DefaultExporter()],
            spanOutputProcessors: [new SensitiveDataFilter()],
          },
        },
      }),
    });
  }
}
