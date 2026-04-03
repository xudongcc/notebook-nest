import { handleChatStream } from '@mastra/ai-sdk';
import { toAISdkV5Messages } from '@mastra/ai-sdk/ui';
import { Body, Controller, Get, Param, Post, Res } from '@nestjs/common';
import { pipeUIMessageStreamToResponse } from 'ai';
import { Response } from 'express';

import { MastraService } from '@/app/mastra/mastra.service';

import { ConversationService } from './conversation.service';

@Controller('api/conversations')
export class ConversationController {
  constructor(
    private readonly mastraService: MastraService,
    private readonly conversationService: ConversationService,
  ) {}

  @Get(':conversationId')
  async get(@Param('conversationId') conversationId: string) {
    const conversation =
      await this.conversationService.findOneOrFail(conversationId);

    const memory = await this.mastraService
      .getAgentById('weatherAgent')
      .getMemory();

    const result = await memory?.recall({
      threadId: conversation.id,
      resourceId: conversation.notebook.id,
    });

    return toAISdkV5Messages(result?.messages ?? []);
  }

  @Post(':conversationId')
  async post(
    @Param('conversationId') conversationId: string,
    @Body() body: any,
    @Res() res: Response,
  ) {
    const conversation =
      await this.conversationService.findOneOrFail(conversationId);

    const stream = await handleChatStream({
      mastra: this.mastraService,
      agentId: 'weatherAgent',
      version: 'v6',
      params: {
        ...body,
        memory: {
          ...body.memory,
          thread: conversation.id,
          resource: conversation.notebook.id,
        },
      },
    });

    // 管道将 UIMessageStream 注入到 Express Response 中
    pipeUIMessageStreamToResponse({ stream, response: res });
  }
}
