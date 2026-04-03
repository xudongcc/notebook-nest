import { registerEnumType } from '@nest-boot/graphql';

export enum SourceType {
  TEXT = 'TEXT',
  HTML = 'HTML',
  MARKDOWN = 'MARKDOWN',
}

registerEnumType(SourceType, {
  name: 'SourceType',
});
