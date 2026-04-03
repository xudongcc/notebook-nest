import { Ref } from '@mikro-orm/core';
import {
  Entity,
  Enum,
  Index,
  ManyToOne,
  Opt,
  PrimaryKey,
  Property,
  raw,
  t,
  Unique,
} from '@mikro-orm/postgresql';
import { VectorType } from '@nest-boot/mikro-orm';
import { Sonyflake } from 'sonyflake-js';

import { Source } from '@/app/source/source.entity';

import { SourceChunkStatus } from './enums/source-chunk-status.enum';

@Entity()
@Index({ properties: ['status'] })
@Index({ properties: ['createdAt'] })
@Unique({ properties: ['source', 'index'] })
@Index({
  properties: ['embedding'],
  expression: (table, columns, indexName) =>
    raw(`create index ?? on ?? using hnsw (?? vector_cosine_ops)`, [
      indexName,
      table,
      columns.embedding,
    ]),
})
export class SourceChunk {
  @PrimaryKey({
    type: t.bigint,
  })
  id: Opt<string> = Sonyflake.next().toString();

  @ManyToOne({
    entity: () => Source,
    deleteRule: 'cascade',
    updateRule: 'cascade',
  })
  source!: Ref<Source>;

  @Property({ type: t.integer })
  index!: number;

  @Property({ type: t.text })
  content!: string;

  @Enum({
    items: () => SourceChunkStatus,
    default: SourceChunkStatus.WAITING,
  })
  status: Opt<SourceChunkStatus> = SourceChunkStatus.WAITING;

  @Property({ type: new VectorType(1536), nullable: true })
  embedding?: number[];

  @Property({ type: t.datetime, defaultRaw: 'now()' })
  createdAt: Opt<Date> = new Date();

  @Property({
    type: t.datetime,
    defaultRaw: 'now()',
    onUpdate: () => new Date(),
  })
  updatedAt: Opt<Date> = new Date();
}
