import { PostgresStore } from '@mastra/pg';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MastraStorage extends PostgresStore {
  constructor(configService: ConfigService) {
    super({
      id: 'mastra-storage',
      connectionString: configService.getOrThrow('DATABASE_URL'),
      schemaName: 'mastra',
    });
  }
}
