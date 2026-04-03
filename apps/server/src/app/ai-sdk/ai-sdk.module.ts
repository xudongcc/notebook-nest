import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const OPENAI_PROVIDER = Symbol('OpenAIProvider');

@Module({
  providers: [
    {
      provide: OPENAI_PROVIDER,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return createOpenAICompatible({
          name: 'openai-compatible',
          baseURL: configService.getOrThrow('OPENAI_BASE_URL'),
          apiKey: configService.getOrThrow('OPENAI_API_KEY'),
        });
      },
    },
  ],
  exports: [OPENAI_PROVIDER],
})
export class AiSdkModule {}
