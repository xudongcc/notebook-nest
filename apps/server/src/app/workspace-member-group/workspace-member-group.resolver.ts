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

import { Workspace } from '@/app/workspace/workspace.entity';
import { CurrentWorkspace } from '@/common/decorators/current-workspace.decorator';
import { PermissionAction } from '@/lib/permission';
import { Can } from '@/lib/permission/decorators/can.decorator';

import {
  WorkspaceMemberConnection,
  WorkspaceMemberConnectionArgs,
} from '../workspace-member/workspace-member.connection-definition';
import { WorkspaceMember } from '../workspace-member/workspace-member.entity';
import { CreateWorkspaceMemberGroupInput } from './inputs/create-workspace-member-group.input';
import { UpdateWorkspaceMemberGroupInput } from './inputs/update-workspace-member-group.input';
import {
  WorkspaceMemberGroupConnection,
  WorkspaceMemberGroupConnectionArgs,
} from './workspace-member-group.connection-definition';
import { WorkspaceMemberGroup } from './workspace-member-group.entity';
import { WorkspaceMemberGroupService } from './workspace-member-group.service';

@Resolver(() => WorkspaceMemberGroup)
export class WorkspaceMemberGroupResolver {
  constructor(
    private readonly workspaceMemberGroupService: WorkspaceMemberGroupService,
    private readonly cm: ConnectionManager,
  ) {}

  @Can(PermissionAction.READ, WorkspaceMemberGroup)
  @Query(() => WorkspaceMemberGroupConnection)
  async workspaceMemberGroups(
    @CurrentWorkspace() workspace: Workspace,
    @Args() args: WorkspaceMemberGroupConnectionArgs,
  ) {
    return await this.cm.find(WorkspaceMemberGroupConnection, args, {
      where: {
        workspace,
      },
    });
  }

  @Can(PermissionAction.READ, WorkspaceMemberGroup)
  @Query(() => WorkspaceMemberGroup)
  async workspaceMemberGroup(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<WorkspaceMemberGroup> {
    return await this.workspaceMemberGroupService.findOneOrFail({
      id,
      workspace,
    });
  }

  @Can(PermissionAction.CREATE, WorkspaceMemberGroup)
  @Mutation(() => WorkspaceMemberGroup)
  async createWorkspaceMemberGroup(
    @CurrentWorkspace() workspace: Workspace,
    @Args('input') input: CreateWorkspaceMemberGroupInput,
  ): Promise<WorkspaceMemberGroup> {
    return await this.workspaceMemberGroupService.createWorkspaceMemberGroup(
      workspace,
      input,
    );
  }

  @Can(PermissionAction.UPDATE, WorkspaceMemberGroup)
  @Mutation(() => WorkspaceMemberGroup)
  async updateWorkspaceMemberGroup(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateWorkspaceMemberGroupInput,
  ): Promise<WorkspaceMemberGroup> {
    const group = await this.workspaceMemberGroupService.findOneOrFail({
      id,
      workspace,
    });

    return await this.workspaceMemberGroupService.updateWorkspaceMemberGroup(
      group,
      input,
    );
  }

  @Can(PermissionAction.DELETE, WorkspaceMemberGroup)
  @Mutation(() => WorkspaceMemberGroup)
  async deleteWorkspaceMemberGroup(
    @CurrentWorkspace() workspace: Workspace,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<WorkspaceMemberGroup> {
    const group = await this.workspaceMemberGroupService.findOneOrFail({
      id,
      workspace,
    });

    return await this.workspaceMemberGroupService.remove(group);
  }

  @Can(PermissionAction.UPDATE, WorkspaceMemberGroup)
  @Mutation(() => WorkspaceMemberGroup)
  async addMembersToWorkspaceMemberGroup(
    @Args('id', { type: () => ID }) id: string,
    @Args('memberIds', { type: () => [ID] }) memberIds: string[],
  ): Promise<WorkspaceMemberGroup> {
    return await this.workspaceMemberGroupService.addMembers(id, memberIds);
  }

  @Can(PermissionAction.UPDATE, WorkspaceMemberGroup)
  @Mutation(() => WorkspaceMemberGroup)
  async removeMembersFromWorkspaceMemberGroup(
    @Args('id', { type: () => ID }) id: string,
    @Args('memberIds', { type: () => [ID] }) memberIds: string[],
  ): Promise<WorkspaceMemberGroup> {
    return await this.workspaceMemberGroupService.removeMembers(id, memberIds);
  }

  @Can(PermissionAction.READ, WorkspaceMember)
  @ResolveField(() => WorkspaceMemberConnection)
  async members(
    @Parent() group: WorkspaceMemberGroup,
    @Args() args: WorkspaceMemberConnectionArgs,
  ) {
    return await this.cm.find(WorkspaceMemberConnection, args, {
      where: {
        groupMembers: {
          group,
        },
      },
    });
  }
}
