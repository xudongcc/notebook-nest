import { Module } from '@nestjs/common';

import { ConversationModule } from '@/app/conversation/conversation.module';
import { NotebookModule } from '@/app/notebook/notebook.module';
import { NotebookSourceModule } from '@/app/notebook-source/notebook-source.module';
import { SourceModule } from '@/app/source/source.module';
import { SourceChunkModule } from '@/app/source-chunk/source-chunk.module';
import { UserModule } from '@/app/user/user.module';
import { WorkspaceModule } from '@/app/workspace/workspace.module';
import { WorkspaceMemberModule } from '@/app/workspace-member/workspace-member.module';
import { WorkspaceMemberGroupModule } from '@/app/workspace-member-group/workspace-member-group.module';
import { WorkspaceMemberGroupMemberModule } from '@/app/workspace-member-group-member/workspace-member-group-member.module';
import { CommonModule } from '@/common/common.module';

@Module({
  imports: [
    CommonModule,
    UserModule,
    WorkspaceModule,
    WorkspaceMemberModule,
    WorkspaceMemberGroupModule,
    WorkspaceMemberGroupMemberModule,
    NotebookModule,
    NotebookSourceModule,
    ConversationModule,
    SourceModule,
    SourceChunkModule,
  ],
})
export class AppModule {}
