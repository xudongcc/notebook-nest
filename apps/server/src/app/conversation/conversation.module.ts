import { Module } from '@nestjs/common';

import { NotebookModule } from '@/app/notebook/notebook.module';

import { MastraModule } from '../mastra/mastra.module';
import { ConversationController } from './conversation.controller';
import { ConversationResolver } from './conversation.resolver';
import { ConversationService } from './conversation.service';

@Module({
  imports: [MastraModule, NotebookModule],
  controllers: [ConversationController],
  providers: [ConversationResolver, ConversationService],
  exports: [ConversationService],
})
export class ConversationModule {}
