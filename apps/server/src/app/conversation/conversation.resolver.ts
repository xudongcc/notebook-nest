import { Args, ID, Mutation, Query, Resolver } from '@nest-boot/graphql';
import { ConnectionManager } from '@nest-boot/graphql-connection';

import { NotebookService } from '@/app/notebook/notebook.service';
import { Workspace } from '@/app/workspace/workspace.entity';
import { CurrentWorkspace } from '@/common/decorators/current-workspace.decorator';
import { Can, PermissionAction } from '@/lib/permission';

import {
  ConversationConnection,
  ConversationConnectionArgs,
} from './conversation.connection-definition';
import { Conversation } from './conversation.entity';
import { ConversationService } from './conversation.service';
import { CreateConversationInput } from './inputs/create-conversation.input';
import { UpdateConversationInput } from './inputs/update-conversation.input';

@Resolver(() => Conversation)
export class ConversationResolver {
  constructor(
    private readonly conversationService: ConversationService,
    private readonly notebookService: NotebookService,
    private readonly cm: ConnectionManager,
  ) {}

  @Can(PermissionAction.READ, Conversation)
  @Query(() => ConversationConnection)
  async conversations(
    @CurrentWorkspace() workspace: Workspace,
    @Args() args: ConversationConnectionArgs,
    @Args({ name: 'notebookId', type: () => ID, nullable: true }) notebookId?: string,
  ) {
    const where: any = { workspace };
    if (notebookId) {
      where.notebook = { id: notebookId };
    }
    return await this.cm.find(ConversationConnection, args, {
      where,
    });
  }

  @Can(PermissionAction.READ, Conversation)
  @Query(() => Conversation)
  async conversation(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<Conversation | null> {
    return await this.conversationService.findOne({ id, workspace });
  }

  @Can(PermissionAction.CREATE, Conversation)
  @Mutation(() => Conversation)
  async createConversation(
    @CurrentWorkspace() workspace: Workspace,
    @Args('input') input: CreateConversationInput,
  ): Promise<Conversation> {
    const notebook = await this.notebookService.findOneOrFail({
      id: input.notebookId,
      workspace,
    });

    return await this.conversationService.createConversation(
      workspace,
      notebook,
      input,
    );
  }

  @Can(PermissionAction.UPDATE, Conversation)
  @Mutation(() => Conversation)
  async updateConversation(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateConversationInput,
  ): Promise<Conversation> {
    const conversation = await this.conversationService.findOneOrFail({
      id,
      workspace,
    });
    return await this.conversationService.update(conversation, input);
  }

  @Can(PermissionAction.DELETE, Conversation)
  @Mutation(() => Conversation)
  async deleteConversation(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<Conversation> {
    const conversation = await this.conversationService.findOneOrFail({
      id,
      workspace,
    });
    return await this.conversationService.update(conversation, {
      deletedAt: new Date(),
    });
  }
}
