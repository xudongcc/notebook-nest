import { Job } from 'bullmq';

export type SourceQueueProcessJob = Job<{ sourceId: string }, void, 'process'>;

export type SourceQueueDeleteJob = Job<{ sourceId: string }, void, 'delete'>;

export type SourceQueueJob = SourceQueueProcessJob | SourceQueueDeleteJob;
