import { handleChatStream } from '@mastra/ai-sdk';
import { toAISdkV5Messages } from '@mastra/ai-sdk/ui';
import { RequestContext } from '@mastra/core/request-context';
import { CurrentUser } from '@nest-boot/auth';
import { Body, Controller, Get, Param, Post, Res } from '@nestjs/common';
import { pipeUIMessageStreamToResponse } from 'ai';
import { Response } from 'express';

import { MastraService } from '@/app/mastra/mastra.service';
import { CurrentWorkspace } from '@/common/decorators/current-workspace.decorator';

import { NotebookAgent } from '../mastra/agents/notebook.agent';
import { User } from '../user/user.entity';
import { Workspace } from '../workspace/workspace.entity';
import { ConversationService } from './conversation.service';

@Controller('api/conversations')
export class ConversationController {
  constructor(
    private readonly mastraService: MastraService,
    private readonly conversationService: ConversationService,
    private readonly notebookAgent: NotebookAgent,
  ) {}

  @Get(':conversationId')
  async get(@Param('conversationId') conversationId: string) {
    const conversation =
      await this.conversationService.findOneOrFail(conversationId);

    const memory = await this.notebookAgent.getMemory();

    const result = await memory?.recall({
      threadId: conversation.id,
      resourceId: conversation.notebook.id,
    });

    return toAISdkV5Messages(result?.messages ?? []);
  }

  @Post(':conversationId')
  async post(
    @CurrentUser() user: User,
    @CurrentWorkspace() workspace: Workspace,
    @Param('conversationId') conversationId: string,
    @Body() body: any,
    @Res() res: Response,
  ) {
    const conversation =
      await this.conversationService.findOneOrFail(conversationId);

    const notebook = await conversation.notebook.load();

    const requestContext = new RequestContext();
    requestContext.set('user', user);
    requestContext.set('workspace', workspace);
    requestContext.set('notebook', notebook);
    requestContext.set('conversation', conversation);

    const stream = await handleChatStream({
      mastra: this.mastraService,
      agentId: this.notebookAgent.id,
      version: 'v6',
      params: {
        ...body,
        requestContext,
        memory: {
          thread: conversation.id,
          resource: conversation.notebook.id,
        },
      },
    });

    pipeUIMessageStreamToResponse({ stream, response: res });
  }
}
