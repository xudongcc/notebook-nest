import { registerEnumType } from '@nest-boot/graphql';

export enum WorkspaceMemberStatus {
  /** 正常 */
  ACTIVE = 'ACTIVE',
  /** 邀请中 */
  INVITING = 'INVITING',
  /** 邀请过期 */
  INVITE_EXPIRED = 'INVITE_EXPIRED',
  /** 禁用 */
  DISABLED = 'DISABLED',
}

registerEnumType(WorkspaceMemberStatus, {
  name: 'WorkspaceMemberStatus',
});
