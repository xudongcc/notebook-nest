import { OpenAICompatibleProvider } from '@ai-sdk/openai-compatible';
import { Agent } from '@mastra/core/agent';
import { createTool } from '@mastra/core/tools';
import { Logger } from '@nest-boot/logger';
import { Inject, Injectable } from '@nestjs/common';
import z from 'zod';

import { OPENAI_PROVIDER } from '@/app/ai-sdk/ai-sdk.module';
import { Notebook } from '@/app/notebook/notebook.entity';
import { NotebookService } from '@/app/notebook/notebook.service';
import { SourceType } from '@/app/source/enums/source-type.enum';
import { SourceService } from '@/app/source/source.service';

import { MastraMemory } from '../mastra.memory';

const addSourceToolInputSchema = z.object({
  type: z.enum(SourceType),
  url: z.string(),
});

const addSourceToolOutputSchema = z.object({
  sourceId: z.string(),
});

@Injectable()
export class NotebookAgent extends Agent {
  constructor(
    private readonly memory: MastraMemory,
    @Inject(OPENAI_PROVIDER)
    private readonly openai: OpenAICompatibleProvider,
    private readonly $logger: Logger,
    private readonly sourceService: SourceService,
    private readonly notebookService: NotebookService,
  ) {
    super({
      id: 'notebook-agent',
      name: '笔记助手',
      instructions: `
        你是一个精通知识管理的智能笔记助手。
        你的核心使命是帮助用户高效地提取、组织与总结他们保存在体系中的各路文档资源（Sources）与对话脉络。
        - **准基线要求：** 所有的回答应当以存储的知识碎片（Chunks）为绝对依据，不要凭空捏造（Hallucinate），力求简明扼要。
        - **功能响应：** 当用户想要引入外部材料或者丢给你某个网页/文字链接时，主动使用你手中的 \`add_source\` 工具帮忙将资料导入为知识源。
`,
      tools: {
        addSource: createTool({
          id: 'add_source',
          description: 'Add a new source to the notebook',
          inputSchema: addSourceToolInputSchema,
          outputSchema: addSourceToolOutputSchema,
          execute: async (
            input: z.infer<typeof addSourceToolInputSchema>,
            context,
          ): Promise<z.infer<typeof addSourceToolOutputSchema>> => {
            this.$logger.assign({ input });
            this.$logger.log('call addSourceTool');

            const notebook: Notebook = context?.requestContext?.get('notebook');

            if (!(notebook instanceof Notebook)) {
              this.logger.error('Request context notebook missing');

              throw new Error(
                '无法添加资料源：当前会话未关联到任何笔记本，请在笔记本内发起对话后重试。',
              );
            }

            const source = await this.sourceService.create({
              type: input.type,
              url: input.url,
            });

            await this.notebookService.addSource(notebook, source);

            return {
              sourceId: source.id,
            };
          },
        }),
      },
      model: openai('gemini-3-flash-preview'),
      memory,
    });
  }
}
