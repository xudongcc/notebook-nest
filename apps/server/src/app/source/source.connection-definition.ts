import { ArgsType, ObjectType } from '@nest-boot/graphql';
import { ConnectionBuilder } from '@nest-boot/graphql-connection';

import { Source } from './source.entity';

export const { Connection, ConnectionArgs } = new ConnectionBuilder(Source)
  .addField({
    field: 'url',
    searchable: true,
    filterable: true,
    type: 'string',
  })
  .addField({
    field: 'status',
    filterable: true,
    type: 'string',
  })
  .addField({
    field: 'created_at',
    replacement: 'createdAt',
    filterable: true,
    sortable: true,
    type: 'date',
  })
  .build();

@ArgsType()
export class SourceConnectionArgs extends ConnectionArgs {}

@ObjectType()
export class SourceConnection extends Connection {}
