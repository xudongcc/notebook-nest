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
  NotebookConnection,
  NotebookConnectionArgs,
} from '@/app/notebook/notebook.connection-definition';
import { Can, PermissionAction } from '@/lib/permission';

import { CreateSourceInput } from './inputs/create-source.input';
import {
  SourceConnection,
  SourceConnectionArgs,
} from './source.connection-definition';
import { Source } from './source.entity';
import { SourceService } from './source.service';

@Resolver(() => Source)
export class SourceResolver {
  constructor(
    private readonly sourceService: SourceService,
    private readonly cm: ConnectionManager,
  ) {}

  @Can(PermissionAction.READ, Source)
  @Query(() => SourceConnection)
  async sources(@Args() args: SourceConnectionArgs) {
    return await this.cm.find(SourceConnection, args);
  }

  @Can(PermissionAction.READ, Source)
  @Query(() => Source)
  async source(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<Source | null> {
    return await this.sourceService.findOne({ id });
  }

  @Can(PermissionAction.CREATE, Source)
  @Mutation(() => Source)
  async createSource(@Args('input') input: CreateSourceInput): Promise<Source> {
    return await this.sourceService.createSource(input);
  }

  @Can(PermissionAction.DELETE, Source)
  @Mutation(() => Source)
  async deleteSource(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<Source> {
    const source = await this.sourceService.findOneOrFail({ id });
    await this.sourceService.remove(source);
    return source;
  }

  @ResolveField(() => NotebookConnection)
  async notebooks(
    @Parent() source: Source,
    @Args() args: NotebookConnectionArgs,
  ) {
    return await this.cm.find(NotebookConnection, args, {
      where: {
        notebookSources: {
          source,
        },
      },
    });
  }
}
