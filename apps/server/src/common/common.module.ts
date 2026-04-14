import { AuthGuard } from '@nest-boot/auth';
import { BullModule } from '@nest-boot/bullmq';
import { GraphQLModule } from '@nest-boot/graphql';
import { GraphQLConnectionModule } from '@nest-boot/graphql-connection';
import { LoggerModule } from '@nest-boot/logger';
import { MikroOrmModule } from '@nest-boot/mikro-orm';
import { RequestContextModule } from '@nest-boot/request-context';
import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { AuthModule } from '@/common/modules/auth.module';
import { ConfigModule } from '@/common/modules/config.module';
import { PermissionModule } from '@/common/modules/permission.module';

import { TransactionEntityManager } from './transaction-entity-manager';

const ServeStaticDynamicModule = ServeStaticModule.forRoot({
  rootPath: join(process.cwd(), 'client'),
});

@Global()
@Module({
  imports: [
    RequestContextModule,
    AuthModule,
    ConfigModule,
    MikroOrmModule.forRoot({
      entityManager: TransactionEntityManager,
    } as any),
    GraphQLModule,
    GraphQLConnectionModule,
    LoggerModule,
    PermissionModule,
    ServeStaticDynamicModule,
    BullModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class CommonModule {}
