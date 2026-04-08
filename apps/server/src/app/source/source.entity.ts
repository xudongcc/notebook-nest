import { Collection, OneToMany } from '@mikro-orm/core';
import {
  Entity,
  Enum,
  Index,
  Opt,
  PrimaryKey,
  Property,
  t,
} from '@mikro-orm/postgresql';
import { Field, ID, ObjectType } from '@nest-boot/graphql';
import { Sonyflake } from 'sonyflake-js';

import { NotebookSource } from '@/app/notebook-source/notebook-source.entity';

import { SourceStatus } from './enums/source-status.enum';
import { SourceType } from './enums/source-type.enum';

@ObjectType()
@Entity()
@Index({ properties: ['createdAt'] })
@Index({ properties: ['status'] })
export class Source {
  @Field(() => ID)
  @PrimaryKey({
    type: t.bigint,
  })
  id: Opt<string> = Sonyflake.next().toString();

  @Field(() => SourceType)
  @Enum({ items: () => SourceType, default: SourceType.TEXT })
  type: Opt<SourceType> = SourceType.TEXT;

  @Field(() => String, { nullable: true })
  @Property({ type: t.text, nullable: true })
  url?: string;

  @Field(() => String, { nullable: true })
  @Property({ type: t.text, nullable: true })
  title?: string;

  @Field(() => String, { nullable: true })
  @Property({ type: t.text, nullable: true })
  content?: string;

  @Field(() => SourceStatus)
  @Enum({ items: () => SourceStatus, default: SourceStatus.PROCESSING })
  status: Opt<SourceStatus> = SourceStatus.PROCESSING;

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

  @OneToMany(() => NotebookSource, (notebookSource) => notebookSource.source)
  notebookSources = new Collection<NotebookSource>(this);
}
