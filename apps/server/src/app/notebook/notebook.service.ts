import { EntityManager } from '@mikro-orm/postgresql';
import { EntityService, IdOrEntity } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';
import { Sonyflake } from 'sonyflake-js';

import { NotebookSource } from '@/app/notebook-source/notebook-source.entity';
import { Source } from '@/app/source/source.entity';
import { Workspace } from '@/app/workspace/workspace.entity';

import { CreateNotebookInput } from './inputs/create-notebook.input';
import { Notebook } from './notebook.entity';

@Injectable()
export class NotebookService extends EntityService<Notebook> {
  constructor(protected readonly em: EntityManager) {
    super(Notebook, em);
  }

  async createNotebook(
    workspace: Workspace,
    input: CreateNotebookInput,
  ): Promise<Notebook> {
    const notebook = this.em.create(Notebook, {
      title: input.title,
      description: input.description,
      workspace,
    });

    await this.em.persist(notebook).flush();

    return notebook;
  }

  /**
   * 将 Source 绑定到指定 Notebook。
   */
  async addSource(
    notebookIdOrEntity: IdOrEntity<Notebook>,
    sourceIdOrEntity: IdOrEntity<Source>,
  ): Promise<Source> {
    const [notebook, source] = await Promise.all([
      this.findOneOrFail(notebookIdOrEntity),
      this.em.findOneOrFail(Source, sourceIdOrEntity),
    ]);

    await this.em.upsert(
      NotebookSource,
      {
        id: Sonyflake.next().toString(),
        notebook,
        source,
      },
      {
        onConflictAction: 'ignore',
        onConflictFields: ['notebook', 'source'],
      },
    );

    return source;
  }

  /**
   * 从 Notebook 中移除 Source 关联。
   */
  async removeSource(
    notebookIdOrEntity: IdOrEntity<Notebook>,
    sourceIdOrEntity: IdOrEntity<Source>,
  ): Promise<Source> {
    const [notebook, source] = await Promise.all([
      this.findOneOrFail(notebookIdOrEntity),
      this.em.findOneOrFail(Source, sourceIdOrEntity),
    ]);

    await this.em.nativeDelete(NotebookSource, {
      notebook,
      source,
    });

    return source;
  }
}
