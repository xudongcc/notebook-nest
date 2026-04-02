import { EntityManager } from '@mikro-orm/postgresql';
import { EntityService } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';

import { Notebook } from '@/app/notebook/notebook.entity';
import { Workspace } from '@/app/workspace/workspace.entity';

import { Conversation } from './conversation.entity';
import { CreateConversationInput } from './inputs/create-conversation.input';

@Injectable()
export class ConversationService extends EntityService<Conversation> {
  constructor(protected readonly em: EntityManager) {
    super(Conversation, em);
  }

  async createConversation(
    workspace: Workspace,
    notebook: Notebook,
    input: CreateConversationInput,
  ): Promise<Conversation> {
    const conversation = this.em.create(Conversation, {
      title: input.title,
      notebook,
      workspace,
    });

    await this.em.persist(conversation).flush();

    return conversation;
  }
}
