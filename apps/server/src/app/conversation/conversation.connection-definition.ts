import { ArgsType, ObjectType } from '@nest-boot/graphql';
import { ConnectionBuilder } from '@nest-boot/graphql-connection';

import { Conversation } from './conversation.entity';

export const { Connection, ConnectionArgs } = new ConnectionBuilder(
  Conversation,
)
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
export class ConversationConnectionArgs extends ConnectionArgs {}

@ObjectType()
export class ConversationConnection extends Connection {}
