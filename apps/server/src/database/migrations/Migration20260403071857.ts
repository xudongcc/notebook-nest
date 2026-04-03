import { Migration } from '@mikro-orm/migrations';

export class Migration20260403071857 extends Migration {
  override async up(): Promise<void> {
    this.addSql(`create extension if not exists vector;`);

    this.addSql(
      `create table "source" ("id" bigserial primary key, "type" text check ("type" in ('TEXT', 'HTML', 'MARKDOWN')) not null default 'TEXT', "url" text null, "content" text null, "status" text check ("status" in ('WAITING', 'PROCESSING', 'COMPLETED', 'FAILED')) not null default 'PROCESSING', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now());`,
    );
    this.addSql(`create index "source_status_index" on "source" ("status");`);
    this.addSql(
      `create index "source_created_at_index" on "source" ("created_at");`,
    );

    this.addSql(
      `create table "source_chunk" ("id" bigserial primary key, "source_id" bigint not null, "index" int not null, "content" text not null, "status" text check ("status" in ('WAITING', 'PROCESSING', 'COMPLETED', 'FAILED')) not null default 'waiting', "embedding" vector(1536) null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now());`,
    );
    this.addSql(
      `create index "source_chunk_embedding_index" on "source_chunk" ("embedding");`,
    );
    this.addSql(
      `create index "source_chunk_created_at_index" on "source_chunk" ("created_at");`,
    );
    this.addSql(
      `create index "source_chunk_status_index" on "source_chunk" ("status");`,
    );
    this.addSql(
      `alter table "source_chunk" add constraint "source_chunk_source_id_index_unique" unique ("source_id", "index");`,
    );

    this.addSql(
      `create table "notebook_source" ("id" bigserial primary key, "notebook_id" bigint not null, "source_id" bigint not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now());`,
    );
    this.addSql(
      `create index "notebook_source_created_at_index" on "notebook_source" ("created_at");`,
    );
    this.addSql(
      `alter table "notebook_source" add constraint "notebook_source_notebook_id_source_id_unique" unique ("notebook_id", "source_id");`,
    );

    this.addSql(
      `alter table "source_chunk" add constraint "source_chunk_source_id_foreign" foreign key ("source_id") references "source" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "notebook_source" add constraint "notebook_source_notebook_id_foreign" foreign key ("notebook_id") references "notebook" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "notebook_source" add constraint "notebook_source_source_id_foreign" foreign key ("source_id") references "source" ("id") on update cascade on delete cascade;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table "source_chunk" drop constraint "source_chunk_source_id_foreign";`,
    );

    this.addSql(
      `alter table "notebook_source" drop constraint "notebook_source_source_id_foreign";`,
    );

    this.addSql(`drop table if exists "source" cascade;`);

    this.addSql(`drop table if exists "source_chunk" cascade;`);

    this.addSql(`drop table if exists "notebook_source" cascade;`);
  }
}
