import { Index, Opt, Property, Unique } from '@mikro-orm/core';
import { Entity, ManyToOne, PrimaryKey, Ref, t } from '@mikro-orm/postgresql';
import { Sonyflake } from 'sonyflake-js';

import { WorkspaceMember } from '@/app/workspace-member/workspace-member.entity';
import { WorkspaceMemberGroup } from '@/app/workspace-member-group/workspace-member-group.entity';

@Entity()
@Index({ properties: ['createdAt'] })
@Unique({ properties: ['group', 'member'] })
export class WorkspaceMemberGroupMember {
  @PrimaryKey({
    type: t.bigint,
  })
  id: Opt<string> = Sonyflake.next().toString();

  @Property({ type: t.datetime, defaultRaw: 'now()' })
  createdAt: Opt<Date> = new Date();

  @Property({
    type: t.datetime,
    defaultRaw: 'now()',
    onUpdate: () => new Date(),
  })
  updatedAt: Opt<Date> = new Date();

  @ManyToOne(() => WorkspaceMemberGroup, {
    updateRule: 'cascade',
    deleteRule: 'cascade',
  })
  group!: Ref<WorkspaceMemberGroup>;

  @ManyToOne(() => WorkspaceMember, {
    updateRule: 'cascade',
    deleteRule: 'cascade',
  })
  member!: Ref<WorkspaceMember>;
}
