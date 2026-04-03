import { EntityManager } from '@mikro-orm/postgresql';
import { EntityService } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';

import { Notebook } from '@/app/notebook/notebook.entity';
import { Source } from '@/app/source/source.entity';

import { NotebookSource } from './notebook-source.entity';

@Injectable()
export class NotebookSourceService extends EntityService<NotebookSource> {
  constructor(protected readonly em: EntityManager) {
    super(NotebookSource, em);
  }

  async createNotebookSource(
    notebook: Notebook,
    source: Source,
  ): Promise<NotebookSource> {
    const notebookSource = this.em.create(NotebookSource, {
      notebook,
      source,
    });

    await this.em.persist(notebookSource).flush();

    return notebookSource;
  }
}
