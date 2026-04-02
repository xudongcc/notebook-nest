import { EntityManager } from '@mikro-orm/postgresql';
import { AuthModule } from '@nest-boot/auth';
import { REQUEST, RequestContext } from '@nest-boot/request-context';
import { ConfigService } from '@nestjs/config';
import { genericOAuth } from 'better-auth/plugins';
import { Request } from 'express';

import { Account } from '@/app/auth/entities/account.entity';
import { Session } from '@/app/auth/entities/session.entity';
import { Verification } from '@/app/auth/entities/verification.entity';
import { User } from '@/app/user/user.entity';
import { Workspace } from '@/app/workspace/workspace.entity';
import { WorkspaceMember } from '@/app/workspace-member/workspace-member.entity';

const AuthDynamicModule = AuthModule.forRootAsync({
  inject: [ConfigService, EntityManager],
  useFactory: (configService: ConfigService, em: EntityManager) => ({
    trustedOrigins: ['*'],
    entities: {
      user: User,
      account: Account,
      session: Session,
      verification: Verification,
    },
    onAuthenticated: async () => {
      const user = RequestContext.get(User);
      const request = RequestContext.get<Request>(REQUEST);

      const workspaceId = request?.headers['x-workspace-id'];

      if (user && typeof workspaceId === 'string') {
        const workspaceMember = await em.findOne(
          WorkspaceMember,
          {
            user,
            workspace: {
              id: workspaceId,
            },
          },
          { populate: ['workspace'] },
        );

        if (workspaceMember) {
          const workspace = workspaceMember.workspace.getEntity();

          if (workspace) {
            RequestContext.set(Workspace, workspace);
            RequestContext.set(WorkspaceMember, workspaceMember);
          }
        }
      }
    },
    plugins: [
      genericOAuth({
        config: [
          {
            providerId: 'oidc',
            clientId: configService.getOrThrow('AUTH_OIDC_ID'),
            clientSecret: configService.getOrThrow('AUTH_OIDC_SECRET'),
            discoveryUrl: configService.getOrThrow('AUTH_OIDC_DISCOVERY_URL'),
            prompt: 'login',
            scopes: ['openid', 'profile', 'email'],
          },
        ],
      }),
    ],
  }),
});

export { AuthDynamicModule as AuthModule };
