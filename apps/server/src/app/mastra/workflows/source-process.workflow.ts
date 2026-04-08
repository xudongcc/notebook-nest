import { OpenAICompatibleProvider } from '@ai-sdk/openai-compatible';
import {
  AnyWorkflow,
  createStep,
  createWorkflow,
} from '@mastra/core/workflows';
import { MDocument } from '@mastra/rag';
import { Inject, Injectable } from '@nestjs/common';
import { embedMany } from 'ai';
import z from 'zod';

import { OPENAI_PROVIDER } from '@/app/ai-sdk/ai-sdk.module';
import { SourceStatus } from '@/app/source/enums/source-status.enum';
import { SourceType } from '@/app/source/enums/source-type.enum';
import { SourceService } from '@/app/source/source.service';
import { SourceChunkStatus } from '@/app/source-chunk/enums/source-chunk-status.enum';
import { SourceChunkService } from '@/app/source-chunk/source-chunk.service';

@Injectable()
export class SourceProcessWorkflowProvider {
  public readonly workflow: AnyWorkflow;

  constructor(
    @Inject(OPENAI_PROVIDER)
    private readonly openai: OpenAICompatibleProvider,
    private readonly sourceService: SourceService,
    private readonly sourceChunkService: SourceChunkService,
  ) {
    const fetchSourceStep = createStep({
      id: 'fetch-source-step',
      inputSchema: z.object({
        id: z.string(),
      }),
      outputSchema: z.object({
        id: z.string(),
        type: z.enum(SourceType),
        url: z.string(),
      }),
      execute: async ({ inputData }) => {
        const source = await this.sourceService.findOneOrFail(inputData.id);
        return {
          id: source.id,
          type: source.type,
          url: source.url,
        };
      },
    });
    const extractSourceContentStep = createStep({
      id: 'extract-source-content-step',
      inputSchema: z.object({
        id: z.string(),
        type: z.enum(SourceType),
        url: z.string(),
      }),
      outputSchema: z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
      }),
      execute: async ({ inputData }) => {
        const response = await fetch(
          'https://web-scraper.lfusho.codefriend.top/api/web-fetch',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.WEB_SCRAPER_API_KEY}`,
            },
            body: JSON.stringify({
              url: inputData.url,
              format: 'markdown',
            }),
          },
        );
        const data: {
          data: {
            title: string;
            content: string;
          };
        } = await response.json();
        return {
          id: inputData.id,
          title: data.data.title,
          content: data.data.content,
        };
      },
    });
    const chunkSourceContentStep = createStep({
      id: 'chunk-source-content-step',
      inputSchema: z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
      }),
      outputSchema: z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
        chunks: z.array(
          z.object({
            index: z.number().int().nonnegative(),
            content: z.string(),
          }),
        ),
      }),
      execute: async ({ inputData }) => {
        const doc = MDocument.fromMarkdown(inputData.content);
        // 使用 MDocument 内置的分块能力
        const docChunks = await doc.chunk();
        // 提取 chunk 中的 text 文本组装为对象数组
        const chunks = docChunks.map((chunk, i) => ({
          index: i,
          content: chunk.text,
        }));
        return {
          id: inputData.id,
          title: inputData.title,
          content: inputData.content,
          chunks,
        };
      },
    });
    const embedSourceChunksStep = createStep({
      id: 'embed-source-chunks-step',
      inputSchema: z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
        chunks: z.array(
          z.object({
            index: z.number().int().nonnegative(),
            content: z.string(),
          }),
        ),
      }),
      outputSchema: z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
        chunks: z.array(
          z.object({
            index: z.number().int().nonnegative(),
            content: z.string(),
            embedding: z.array(z.number()),
          }),
        ),
      }),
      execute: async ({ inputData }) => {
        if (!inputData.chunks.length) {
          return { ...inputData, chunks: [] };
        }

        const { embeddings } = await embedMany({
          model: this.openai.embeddingModel('qwen/qwen3-embedding-8b'),
          values: inputData.chunks.map((chunk) => chunk.content),
          providerOptions: {
            'openai-compatible': {
              dimensions: 1536,
            },
          },
        });

        const embeddedChunks = inputData.chunks.map((chunk, i) => ({
          ...chunk,
          embedding: embeddings[i],
        }));

        return {
          id: inputData.id,
          title: inputData.title,
          content: inputData.content,
          chunks: embeddedChunks,
        };
      },
    });

    const saveSourceStep = createStep({
      id: 'save-source-step',
      inputSchema: z.object({
        id: z.string(),
        title: z.string(),
        content: z.string(),
        chunks: z.array(
          z.object({
            index: z.number().int().nonnegative(),
            content: z.string(),
            embedding: z.array(z.number()),
          }),
        ),
      }),
      outputSchema: z.object({
        status: z.enum(SourceStatus),
      }),
      execute: async ({ inputData }) => {
        // 在 Workflow 的最终环节集中处理副作用 (落库)
        const source = await sourceService.update(inputData.id, {
          title: inputData.title,
          content: inputData.content,
        });

        await Promise.all(
          inputData.chunks.map((chunk) =>
            this.sourceChunkService.create({
              source,
              index: chunk.index,
              content: chunk.content,
              embedding: chunk.embedding,
              status: SourceChunkStatus.COMPLETED,
            }),
          ),
        );

        await sourceService.update(inputData.id, {
          status: SourceStatus.COMPLETED,
        });

        return {
          status: source.status,
        };
      },
    });

    this.workflow = createWorkflow({
      id: 'source-process-workflow',
      inputSchema: z.object({
        id: z.string(),
      }),
      outputSchema: z.object({
        status: z.enum(SourceStatus),
      }),
    })
      .then(fetchSourceStep)
      .then(extractSourceContentStep)
      .then(chunkSourceContentStep)
      .then(embedSourceChunksStep)
      .then(saveSourceStep)
      .commit();
  }
}
