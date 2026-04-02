import { EntityManager } from '@mikro-orm/postgresql';
import { Logger } from '@nest-boot/logger';
import { EntityService, IdOrEntity } from '@nest-boot/mikro-orm';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Sonyflake } from 'sonyflake-js';

import { Workspace } from '@/app/workspace/workspace.entity';
import { WorkspaceMember } from '@/app/workspace-member/workspace-member.entity';
import { WorkspaceMemberService } from '@/app/workspace-member/workspace-member.service';
import { WorkspaceMemberGroupMember } from '@/app/workspace-member-group-member/workspace-member-group-member.entity';

import { CreateWorkspaceMemberGroupInput } from './inputs/create-workspace-member-group.input';
import { UpdateWorkspaceMemberGroupInput } from './inputs/update-workspace-member-group.input';
import { WorkspaceMemberGroup } from './workspace-member-group.entity';

@Injectable()
export class WorkspaceMemberGroupService extends EntityService<WorkspaceMemberGroup> {
  constructor(
    protected readonly em: EntityManager,
    private readonly logger: Logger,
    private readonly workspaceMemberService: WorkspaceMemberService,
  ) {
    super(WorkspaceMemberGroup, em);
    this.logger.setContext(WorkspaceMemberGroupService.name);
  }

  async createWorkspaceMemberGroup(
    workspace: Workspace,
    input: CreateWorkspaceMemberGroupInput,
  ): Promise<WorkspaceMemberGroup> {
    this.logger.assign({ workspaceId: workspace.id, name: input.name });

    // 检查名称是否已存在
    const existing = await this.findOne({
      name: input.name,
      workspace,
    });

    if (existing) {
      this.logger.warn('成员组名称已存在', { name: input.name });
      throw new BadRequestException('成员组名称已存在');
    }

    const group = this.em.create(WorkspaceMemberGroup, {
      name: input.name,
      description: input.description,
      permissions: input.permissions ?? [],
      workspace,
    });

    await this.em.persist(group).flush();

    // 如果提供了 memberIds，添加成员到组
    if (input.memberIds && input.memberIds.length > 0) {
      // 验证所有成员是否属于该工作空间
      const members = await this.em.find(WorkspaceMember, {
        id: { $in: input.memberIds },
        workspace,
      });

      if (members.length !== input.memberIds.length) {
        this.logger.warn('部分成员不存在或不属于该工作空间', {
          requested: input.memberIds.length,
          found: members.length,
        });
        throw new BadRequestException('部分成员不存在或不属于该工作空间');
      }

      // 创建成员组关联
      for (const member of members) {
        const groupMember = this.em.create(WorkspaceMemberGroupMember, {
          group,
          member,
        });
        this.em.persist(groupMember);
      }

      await this.em.flush();
      this.logger.log('成员组创建成功并添加成员', {
        groupId: group.id,
        memberCount: members.length,
      });
    } else {
      this.logger.log('成员组创建成功', { groupId: group.id });
    }

    return group;
  }

  async updateWorkspaceMemberGroup(
    group: WorkspaceMemberGroup,
    input: UpdateWorkspaceMemberGroupInput,
  ): Promise<WorkspaceMemberGroup> {
    this.logger.assign({ groupId: group.id });

    // 如果更新名称，检查名称是否已存在
    if (input.name && input.name !== group.name) {
      const workspace = await group.workspace.loadOrFail();
      const existing = await this.findOne({
        name: input.name,
        workspace,
      });

      if (existing && existing.id !== group.id) {
        this.logger.warn('成员组名称已存在', { name: input.name });
        throw new BadRequestException('成员组名称已存在');
      }
    }

    const updated = await this.update(group, input);

    this.logger.log('成员组更新成功');

    return updated;
  }

  async addMembers(
    idOrEntity: IdOrEntity<WorkspaceMemberGroup>,
    memberIdsOrEntities: IdOrEntity<WorkspaceMember>[],
  ): Promise<WorkspaceMemberGroup> {
    const [group, ...members] = await Promise.all([
      this.findOneOrFail(idOrEntity),
      ...memberIdsOrEntities.map((memberIdOrEntity) =>
        this.workspaceMemberService.findOneOrFail(memberIdOrEntity),
      ),
    ]);

    await this.em.upsertMany(
      WorkspaceMemberGroupMember,
      members.map((member) => ({
        id: Sonyflake.next().toString(),
        group,
        member,
      })),
      {
        onConflictAction: 'ignore',
        onConflictFields: ['group', 'member'],
      },
    );

    return group;
  }

  async removeMembers(
    idOrEntity: IdOrEntity<WorkspaceMemberGroup>,
    memberIdsOrEntities: IdOrEntity<WorkspaceMember>[],
  ): Promise<WorkspaceMemberGroup> {
    const [group, ...members] = await Promise.all([
      this.findOneOrFail(idOrEntity),
      ...memberIdsOrEntities.map((memberIdOrEntity) =>
        this.workspaceMemberService.findOneOrFail(memberIdOrEntity),
      ),
    ]);

    await this.em.nativeDelete(WorkspaceMemberGroupMember, {
      group,
      member: { $in: members },
    });

    return group;
  }
}
