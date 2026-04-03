import { EntityManager } from '@mikro-orm/postgresql';
import { EntityService } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';

import { CreateSourceInput } from './inputs/create-source.input';
import { Source } from './source.entity';

@Injectable()
export class SourceService extends EntityService<Source> {
  constructor(protected readonly em: EntityManager) {
    super(Source, em);
  }

  async createSource(input: CreateSourceInput): Promise<Source> {
    const source = this.em.create(Source, {
      type: input.type,
      url: input.url,
      content: input.content,
    });

    await this.em.persist(source).flush();

    return source;
  }
}
