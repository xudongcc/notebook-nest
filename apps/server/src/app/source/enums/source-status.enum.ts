import { registerEnumType } from '@nest-boot/graphql';

export enum SourceStatus {
  WAITING = 'WAITING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

registerEnumType(SourceStatus, {
  name: 'SourceStatus',
});
