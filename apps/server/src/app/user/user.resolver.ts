import { CurrentUser } from '@nest-boot/auth';
import { Query, Resolver } from '@nest-boot/graphql';

import { Can, PermissionAction } from '@/lib/permission';

import { User } from './user.entity';

@Resolver(() => User)
export class UserResolver {
  @Can(PermissionAction.READ, User)
  @Query(() => User)
  currentUser(@CurrentUser() user: User) {
    return user;
  }
}
