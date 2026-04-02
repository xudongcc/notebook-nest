import { Module } from '@nestjs/common';

import { WeatherAgent } from './agents/weather.agent';
import { MastraMemory } from './mastra.memory';
import { MastraService } from './mastra.service';
import { MastraStorage } from './mastra.storage';

@Module({
  providers: [MastraStorage, MastraMemory, MastraService, WeatherAgent],
  exports: [MastraService, MastraMemory],
})
export class MastraModule {}
