import { Field, InputType } from '@nest-boot/graphql';
import { IsArray, IsOptional, IsString, MaxLength } from 'class-validator';

import { WorkspaceMemberPermission } from '@/app/workspace-member/workspace-member-permission.enum';

@InputType()
export class CreateWorkspaceMemberGroupInput {
  @IsString()
  @MaxLength(255)
  @Field(() => String)
  name!: string;

  @IsOptional()
  @IsString()
  @Field(() => String, { nullable: true })
  description?: string;

  @IsOptional()
  @IsArray()
  @Field(() => [WorkspaceMemberPermission], { nullable: true })
  permissions?: WorkspaceMemberPermission[];

  @IsOptional()
  @IsArray()
  @Field(() => [String], { nullable: true })
  memberIds?: string[];
}
