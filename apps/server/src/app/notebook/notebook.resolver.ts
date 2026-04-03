import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nest-boot/graphql';
import { ConnectionManager } from '@nest-boot/graphql-connection';

import {
  ConversationConnection,
  ConversationConnectionArgs,
} from '@/app/conversation/conversation.connection-definition';
import {
  SourceConnection,
  SourceConnectionArgs,
} from '@/app/source/source.connection-definition';
import { Workspace } from '@/app/workspace/workspace.entity';
import { CurrentWorkspace } from '@/common/decorators/current-workspace.decorator';
import { Can, PermissionAction } from '@/lib/permission';

import { CreateNotebookInput } from './inputs/create-notebook.input';
import { UpdateNotebookInput } from './inputs/update-notebook.input';
import {
  NotebookConnection,
  NotebookConnectionArgs,
} from './notebook.connection-definition';
import { Notebook } from './notebook.entity';
import { NotebookService } from './notebook.service';

@Resolver(() => Notebook)
export class NotebookResolver {
  constructor(
    private readonly notebookService: NotebookService,
    private readonly cm: ConnectionManager,
  ) {}

  @Can(PermissionAction.READ, Notebook)
  @Query(() => NotebookConnection)
  async notebooks(
    @CurrentWorkspace() workspace: Workspace,
    @Args() args: NotebookConnectionArgs,
  ) {
    return await this.cm.find(NotebookConnection, args, {
      where: {
        workspace,
      },
    });
  }

  @Can(PermissionAction.READ, Notebook)
  @Query(() => Notebook)
  async notebook(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<Notebook | null> {
    return await this.notebookService.findOne({ id, workspace });
  }

  @Can(PermissionAction.CREATE, Notebook)
  @Mutation(() => Notebook)
  async createNotebook(
    @CurrentWorkspace() workspace: Workspace,
    @Args('input') input: CreateNotebookInput,
  ): Promise<Notebook> {
    return await this.notebookService.createNotebook(workspace, input);
  }

  @Can(PermissionAction.UPDATE, Notebook)
  @Mutation(() => Notebook)
  async updateNotebook(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateNotebookInput,
  ): Promise<Notebook> {
    const notebook = await this.notebookService.findOneOrFail({
      id,
      workspace,
    });
    return await this.notebookService.update(notebook, input);
  }

  @Can(PermissionAction.DELETE, Notebook)
  @Mutation(() => Notebook)
  async deleteNotebook(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<Notebook> {
    const notebook = await this.notebookService.findOneOrFail({
      id,
      workspace,
    });
    return await this.notebookService.update(notebook, {
      deletedAt: new Date(),
    });
  }

  @ResolveField(() => ConversationConnection)
  async conversations(
    @Parent() notebook: Notebook,
    @Args() args: ConversationConnectionArgs,
  ) {
    return await this.cm.find(ConversationConnection, args, {
      where: {
        notebook,
      },
    });
  }

  @ResolveField(() => SourceConnection)
  async sources(
    @Parent() notebook: Notebook,
    @Args() args: SourceConnectionArgs,
  ) {
    return await this.cm.find(SourceConnection, args, {
      where: {
        notebookSources: {
          notebook,
        },
      },
    });
  }
}
