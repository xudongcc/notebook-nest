import { ArgsType, ObjectType } from '@nest-boot/graphql';
import { ConnectionBuilder } from '@nest-boot/graphql-connection';

import { Notebook } from './notebook.entity';

export const { Connection, ConnectionArgs } = new ConnectionBuilder(Notebook)
  .addField({
    field: 'title',
    searchable: true,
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
export class NotebookConnectionArgs extends ConnectionArgs {}

@ObjectType()
export class NotebookConnection extends Connection {}
