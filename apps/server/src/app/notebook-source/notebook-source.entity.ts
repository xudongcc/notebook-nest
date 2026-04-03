import { Ref } from '@mikro-orm/core';
import {
  Entity,
  Index,
  ManyToOne,
  Opt,
  PrimaryKey,
  Property,
  t,
  Unique,
} from '@mikro-orm/postgresql';
import { Sonyflake } from 'sonyflake-js';

import { Notebook } from '@/app/notebook/notebook.entity';
import { Source } from '@/app/source/source.entity';

@Entity()
@Index({ properties: ['createdAt'] })
@Unique({ properties: ['notebook', 'source'] })
export class NotebookSource {
  @PrimaryKey({
    type: t.bigint,
  })
  id: Opt<string> = Sonyflake.next().toString();

  @ManyToOne({
    entity: () => Notebook,
    deleteRule: 'cascade',
    updateRule: 'cascade',
  })
  notebook!: Ref<Notebook>;

  @ManyToOne({
    entity: () => Source,
    deleteRule: 'cascade',
    updateRule: 'cascade',
  })
  source!: Ref<Source>;

  @Property({ type: t.datetime, defaultRaw: 'now()' })
  createdAt: Opt<Date> = new Date();

  @Property({
    type: t.datetime,
    defaultRaw: 'now()',
    onUpdate: () => new Date(),
  })
  updatedAt: Opt<Date> = new Date();
}
