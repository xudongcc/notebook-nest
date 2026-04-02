import { EntityManager } from '@mikro-orm/postgresql';
import { RequestContext } from '@nest-boot/request-context';

import { Workspace } from '@/app/workspace/workspace.entity';
import { WorkspaceMemberRole } from '@/app/workspace-member/enums/workspace-member-role.enum';
import { WorkspaceMemberStatus } from '@/app/workspace-member/enums/workspace-member-status.enum';
import { WorkspaceMember } from '@/app/workspace-member/workspace-member.entity';
import { WorkspaceMemberPermission } from '@/app/workspace-member/workspace-member-permission.enum';
import { WorkspaceMemberGroup } from '@/app/workspace-member-group/workspace-member-group.entity';
import { WorkspaceMemberGroupMember } from '@/app/workspace-member-group-member/workspace-member-group-member.entity';
import {
  PermissionAbilityBuilder,
  PermissionAction,
  PermissionModule,
} from '@/lib/permission';

const PermissionDynamicModule = PermissionModule.forRootAsync({
  inject: [EntityManager],
  useFactory: (em: EntityManager) => {
    return {
      buildAbility: async () => {
        const workspaceMember = RequestContext.get(WorkspaceMember);

        if (!workspaceMember) {
          return null;
        }

        // 如果 workspaceMember 状态为 DISABLED，则返回 null
        if (workspaceMember.status === WorkspaceMemberStatus.DISABLED) {
          return null;
        }

        // 获取 workspaceMember 所在的所有成员组
        const workspaceMemberGroups = await em
          .fork()
          .find(WorkspaceMemberGroup, {
            groupMembers: {
              member: workspaceMember,
            },
          });

        // 合并成员组权限和成员权限，去重, 联合权限，取并集
        const permissions = [
          ...new Set([
            ...workspaceMember.permissions,
            ...workspaceMemberGroups.flatMap((group) => group.permissions),
          ]),
        ];

        const { can, cannot, build } = new PermissionAbilityBuilder();

        can(PermissionAction.CREATE, Workspace);

        if (workspaceMember.role === WorkspaceMemberRole.OWNER) {
          can(PermissionAction.MANAGE, 'all');
        } else if (workspaceMember.role === WorkspaceMemberRole.ADMIN) {
          can(PermissionAction.MANAGE, 'all');
          cannot(PermissionAction.DELETE, Workspace);
        } else {
          can(PermissionAction.READ, 'all');
        }

        if (permissions.includes(WorkspaceMemberPermission.MANAGE_WORKSPACE)) {
          can(PermissionAction.MANAGE, Workspace);
        }

        if (permissions.includes(WorkspaceMemberPermission.MANAGE_MEMBERS)) {
          can(PermissionAction.MANAGE, WorkspaceMember);
          can(PermissionAction.MANAGE, WorkspaceMemberGroup);
          can(PermissionAction.MANAGE, WorkspaceMemberGroupMember);
        }

        return build();
      },
    };
  },
});

export { PermissionDynamicModule as PermissionModule };
