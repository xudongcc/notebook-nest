import { ArgsType, ObjectType } from '@nest-boot/graphql';
import { ConnectionBuilder } from '@nest-boot/graphql-connection';

import { WorkspaceMember } from './workspace-member.entity';

export const { Connection, ConnectionArgs } = new ConnectionBuilder(
  WorkspaceMember,
)
  .addField({
    field: 'name',
    replacement: 'searchableName',
    searchable: true,
    filterable: true,
    fulltext: true,
    type: 'string',
  })
  .addField({
    field: 'role',
    filterable: true,
    type: 'string',
  })
  .addField({
    field: 'email',
    searchable: true,
    filterable: true,
    fulltext: true,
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
export class WorkspaceMemberConnectionArgs extends ConnectionArgs {}

@ObjectType()
export class WorkspaceMemberConnection extends Connection {}
