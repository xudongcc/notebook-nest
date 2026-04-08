import { Processor, WorkerHost } from '@nest-boot/bullmq';
import { Logger } from '@nest-boot/logger';

import { MastraService } from '@/app/mastra/mastra.service';

import { SOURCE_QUEUE_NAME } from '../source.constants';
import { SourceQueueJob } from '../types/source-queue-job.type';

@Processor(SOURCE_QUEUE_NAME)
export class SourceProcessor extends WorkerHost {
  constructor(
    private readonly logger: Logger,
    private readonly mastraService: MastraService,
  ) {
    super();
    this.logger.setContext(SourceProcessor.name);
  }

  async process(job: SourceQueueJob) {
    this.logger.assign({ jobId: job.id, jobName: job.name, jobData: job.data });

    switch (job.name) {
      case 'process': {
        await this.handleProcess(job);
        return;
      }

      default: {
        this.logger.warn('未知的任务类型', { name: job.name });
      }
    }
  }

  async handleProcess(job: SourceQueueJob) {
    this.logger.log('开始处理资料源');

    const workflow = this.mastraService.getWorkflowById(
      'source-process-workflow',
    );

    const run = await workflow.createRun();

    const result = await run.start({
      inputData: {
        id: job.data.sourceId,
      },
    });

    if (result.status === 'failed') {
      this.logger.error('资料源处理失败', { error: result.error });
    }

    this.logger.log('资料源处理完成');
  }
}
