import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const GOOGLE_PROVIDER = Symbol('GoogleProvider');
export const OPENAI_PROVIDER = Symbol('OpenAIProvider');

@Module({
  providers: [
    {
      provide: GOOGLE_PROVIDER,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return createGoogleGenerativeAI({
          apiKey: configService.getOrThrow('GOOGLE_GENERATIVE_AI_API_KEY'),
          baseURL: configService.get('GOOGLE_GENERATIVE_AI_BASE_URL'),
        });
      },
    },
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
  exports: [GOOGLE_PROVIDER, OPENAI_PROVIDER],
})
export class AiSdkModule {}
