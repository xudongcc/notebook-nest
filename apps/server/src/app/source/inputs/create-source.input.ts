import { Field, InputType } from '@nest-boot/graphql';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { SourceType } from '../enums/source-type.enum';

@InputType()
export class CreateSourceInput {
  @IsEnum(SourceType)
  @Field(() => SourceType)
  type!: SourceType;

  @IsOptional()
  @IsString()
  @Field(() => String, { nullable: true })
  url?: string;

  @IsOptional()
  @IsString()
  @Field(() => String, { nullable: true })
  content?: string;
}
