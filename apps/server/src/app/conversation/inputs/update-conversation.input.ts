import { Field, InputType } from '@nest-boot/graphql';
import { IsOptional, IsString } from 'class-validator';

@InputType()
export class UpdateConversationInput {
  @IsOptional()
  @IsString()
  @Field(() => String, { nullable: true })
  title?: string;
}
