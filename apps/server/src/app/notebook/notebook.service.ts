import { EntityManager } from '@mikro-orm/postgresql';
import { EntityService } from '@nest-boot/mikro-orm';
import { Injectable } from '@nestjs/common';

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
}
