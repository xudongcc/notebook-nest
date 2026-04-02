import { registerEnumType } from '@nest-boot/graphql';

export enum WorkspaceMemberPermission {
  MANAGE_WORKSPACE = 'MANAGE_WORKSPACE',
  MANAGE_MEMBERS = 'MANAGE_MEMBERS',
}

registerEnumType(WorkspaceMemberPermission, {
  name: 'WorkspacePermission',
});
