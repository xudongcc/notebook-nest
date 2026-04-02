import { Mastra } from '@mastra/core';
import { PinoLogger } from '@mastra/loggers';
import {
  DefaultExporter,
  Observability,
  SensitiveDataFilter,
} from '@mastra/observability';
import { Injectable } from '@nestjs/common';

import { WeatherAgent } from './agents/weather.agent';
import { MastraStorage } from './mastra.storage';

@Injectable()
export class MastraService extends Mastra {
  constructor(storage: MastraStorage, weatherAgent: WeatherAgent) {
    super({
      agents: { weatherAgent },
      storage,
      logger: new PinoLogger({
        name: 'Mastra',
        level: 'info',
      }),
      observability: new Observability({
        configs: {
          default: {
            serviceName: 'mastra',
            exporters: [new DefaultExporter()],
            spanOutputProcessors: [new SensitiveDataFilter()],
          },
        },
      }),
    });
  }
}
