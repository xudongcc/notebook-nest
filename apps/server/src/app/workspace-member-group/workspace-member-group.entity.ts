import {
  Collection,
  Enum,
  FullTextType,
  Index,
  ManyToOne,
  OneToMany,
  Opt,
  PrimaryKey,
  Property,
  Ref,
  t,
  Unique,
} from '@mikro-orm/postgresql';
import { Entity } from '@mikro-orm/postgresql';
import { Field, HideField, ID, ObjectType } from '@nest-boot/graphql';
import { Sonyflake } from 'sonyflake-js';

import { Workspace } from '@/app/workspace/workspace.entity';
import { WorkspaceMemberPermission } from '@/app/workspace-member/workspace-member-permission.enum';
import { WorkspaceMemberGroupMember } from '@/app/workspace-member-group-member/workspace-member-group-member.entity';
import { SearchableProperty } from '@/common/decorators/searchable-property.decorator';

@ObjectType()
@Entity()
@Unique({ properties: ['name', 'workspace'] })
@Index({ properties: ['createdAt'] })
@Index({ properties: ['searchableName'], type: 'fulltext' })
@Index({ properties: ['searchableDescription'], type: 'fulltext' })
export class WorkspaceMemberGroup {
  @Field(() => ID)
  @PrimaryKey({
    type: t.bigint,
  })
  id: Opt<string> = Sonyflake.next().toString();

  @Field(() => String)
  @Property({ type: t.string })
  name!: string;

  // eslint-disable-next-line @nest-boot/entity-property-config-from-types
  @HideField()
  @SearchableProperty({
    type: new FullTextType('extensions.jiebacfg'),
    properties: ['name'],
    nullable: true,
  })
  searchableName?: string;

  @Field(() => String, { nullable: true })
  @Property({ type: t.text, nullable: true })
  description?: string;

  // eslint-disable-next-line @nest-boot/entity-property-config-from-types
  @HideField()
  @SearchableProperty({
    type: new FullTextType('extensions.jiebacfg'),
    properties: ['description'],
    nullable: true,
  })
  searchableDescription?: string;

  @Field(() => [WorkspaceMemberPermission])
  @Enum({
    array: true,
    items: () => WorkspaceMemberPermission,
    default: [],
  })
  permissions: Opt<WorkspaceMemberPermission[]> = [];

  @Field(() => Date)
  @Property({ type: t.datetime, defaultRaw: 'now()' })
  createdAt: Opt<Date> = new Date();

  @Field(() => Date)
  @Property({
    type: t.datetime,
    defaultRaw: 'now()',
    onUpdate: () => new Date(),
  })
  updatedAt: Opt<Date> = new Date();

  @ManyToOne(() => Workspace, { updateRule: 'cascade', deleteRule: 'cascade' })
  workspace!: Ref<Workspace>;

  @OneToMany(
    () => WorkspaceMemberGroupMember,
    (workspaceMemberGroupMember) => workspaceMemberGroupMember.group,
  )
  groupMembers = new Collection<WorkspaceMemberGroupMember>(this);
}
