import { Collection, Filter, OneToMany, Ref } from '@mikro-orm/core';
import {
  Entity,
  Index,
  ManyToOne,
  Opt,
  PrimaryKey,
  Property,
  t,
} from '@mikro-orm/postgresql';
import { Field, ID, ObjectType } from '@nest-boot/graphql';
import { Sonyflake } from 'sonyflake-js';

import { Conversation } from '@/app/conversation/conversation.entity';
import { NotebookSource } from '@/app/notebook-source/notebook-source.entity';
import { Workspace } from '@/app/workspace/workspace.entity';

@ObjectType()
@Entity()
@Filter({
  name: 'softDeleted',
  cond: { deletedAt: { $eq: null } },
  default: true,
})
@Index({ properties: ['createdAt'] })
@Index({ properties: ['deletedAt'] })
@Index({ properties: ['workspace'] })
export class Notebook {
  @Field(() => ID)
  @PrimaryKey({
    type: t.bigint,
  })
  id: Opt<string> = Sonyflake.next().toString();

  @Field(() => String)
  @Property({ type: t.string })
  title!: string;

  @Field(() => String, { nullable: true })
  @Property({ type: t.text, nullable: true })
  description?: string;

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

  @Field(() => Date, { nullable: true })
  @Property({ type: t.datetime, nullable: true })
  deletedAt?: Date;

  @ManyToOne({ updateRule: 'cascade', deleteRule: 'cascade' })
  workspace!: Ref<Workspace>;

  @OneToMany(() => Conversation, (conversation) => conversation.notebook)
  conversations = new Collection<Conversation>(this);

  @OneToMany(() => NotebookSource, (notebookSource) => notebookSource.notebook)
  notebookSources = new Collection<NotebookSource>(this);
}
