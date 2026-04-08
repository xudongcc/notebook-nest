import { MastraServer } from '@mastra/express';
import { Logger } from '@nest-boot/logger';
import { RequestContextMiddleware } from '@nest-boot/request-context';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import express, { Application } from 'express';

import { AppModule } from '@/app/app.module';

import { MastraService } from './app/mastra/mastra.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    cors: true,
    bodyParser: false,
  });

  app.useLogger(await app.resolve(Logger));

  app.useGlobalPipes(
    new ValidationPipe({ transform: true, forbidUnknownValues: false }),
  );

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.enableShutdownHooks();

  const expressApp: Application = app.getHttpAdapter().getInstance();

  expressApp.use(express.json());
  expressApp.use(
    app
      .get(RequestContextMiddleware)
      .use.bind(app.get(RequestContextMiddleware)),
  );

  // 非开发环境提供 Mastra API 方便调试
  if (process.env.NODE_ENV !== 'production') {
    const server = new MastraServer({
      app: expressApp,
      mastra: app.get(MastraService),
    });

    await server.init();
  }

  await app.listen(process.env.PORT ?? 4000);
}

void bootstrap();
