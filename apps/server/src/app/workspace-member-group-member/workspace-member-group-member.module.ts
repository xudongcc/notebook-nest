import { Module } from '@nestjs/common';

import { WorkspaceMemberGroupMemberService } from './workspace-member-group-member.service';

@Module({
  providers: [WorkspaceMemberGroupMemberService],
  exports: [WorkspaceMemberGroupMemberService],
})
export class WorkspaceMemberGroupMemberModule {}
