import { Module } from '@nestjs/common';

import { WorkspaceMemberModule } from '@/app/workspace-member/workspace-member.module';

import { WorkspaceMemberGroupResolver } from './workspace-member-group.resolver';
import { WorkspaceMemberGroupService } from './workspace-member-group.service';

@Module({
  imports: [WorkspaceMemberModule],
  providers: [WorkspaceMemberGroupResolver, WorkspaceMemberGroupService],
  exports: [WorkspaceMemberGroupService],
})
export class WorkspaceMemberGroupModule {}
