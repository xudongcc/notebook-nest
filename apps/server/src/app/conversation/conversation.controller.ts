import { handleChatStream } from '@mastra/ai-sdk';
import { Body, Controller, Param, Post, Res } from '@nestjs/common';
import { pipeUIMessageStreamToResponse } from 'ai';
import { Response } from 'express';

import { MastraService } from '@/app/mastra/mastra.service';

@Controller('api/conversations')
export class ConversationController {
  constructor(private readonly mastraService: MastraService) {}

  @Post(':conversationId')
  async chat(
    @Param('conversationId') conversationId: string,
    @Body() body: any,
    @Res() res: Response,
  ) {
    const stream = await handleChatStream({
      mastra: this.mastraService,
      agentId: 'weatherAgent', // 使用 mastra 导出的 agent
      version: 'v6',
      params: {
        ...body,
        memory: {
          ...body.memory,
          thread: conversationId,
        },
      },
    });

    // 管道将 UIMessageStream 注入到 Express Response 中
    pipeUIMessageStreamToResponse({ stream, response: res });
  }
}
