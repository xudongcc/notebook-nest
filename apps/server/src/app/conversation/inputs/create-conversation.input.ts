import { Field, ID, InputType } from '@nest-boot/graphql';
import { IsString } from 'class-validator';

@InputType()
export class CreateConversationInput {
  @IsString()
  @Field(() => ID)
  notebookId!: string;

  @IsString()
  @Field(() => String)
  title!: string;
}
