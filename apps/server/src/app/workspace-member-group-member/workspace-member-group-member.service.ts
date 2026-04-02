import { EntityManager } from '@mikro-orm/postgresql';
import { EntityService } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';

import { WorkspaceMemberGroupMember } from './workspace-member-group-member.entity';

@Injectable()
export class WorkspaceMemberGroupMemberService extends EntityService<WorkspaceMemberGroupMember> {
  constructor(protected readonly em: EntityManager) {
    super(WorkspaceMemberGroupMember, em);
  }
}
