import { Migration } from '@mikro-orm/migrations';

export class Migration20260403152805 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "source" ("id" bigserial primary key, "type" text check ("type" in ('TEXT', 'HTML', 'MARKDOWN')) not null default 'TEXT', "url" text null, "title" text null, "content" text null, "status" text check ("status" in ('WAITING', 'PROCESSING', 'COMPLETED', 'FAILED')) not null default 'PROCESSING', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now());`);
    this.addSql(`create index "source_status_index" on "source" ("status");`);
    this.addSql(`create index "source_created_at_index" on "source" ("created_at");`);

    this.addSql(`create table "source_chunk" ("id" bigserial primary key, "source_id" bigint not null, "index" int not null, "content" text not null, "status" text check ("status" in ('WAITING', 'PROCESSING', 'COMPLETED', 'FAILED')) not null default 'WAITING', "embedding" vector(1536) null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now());`);
    this.addSql(`create index source_chunk_embedding_index on source_chunk using hnsw (embedding vector_cosine_ops);`);
    this.addSql(`create index "source_chunk_created_at_index" on "source_chunk" ("created_at");`);
    this.addSql(`create index "source_chunk_status_index" on "source_chunk" ("status");`);
    this.addSql(`alter table "source_chunk" add constraint "source_chunk_source_id_index_unique" unique ("source_id", "index");`);

    this.addSql(`create table "user" ("id" bigserial primary key, "email_verified" boolean not null default false, "image" text null, "name" varchar(255) not null, "email" varchar(255) not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now());`);
    this.addSql(`alter table "user" add constraint "user_email_unique" unique ("email");`);
    this.addSql(`create index "user_created_at_index" on "user" ("created_at");`);

    this.addSql(`create table "session" ("id" uuid not null, "token" text not null, "user_id" bigint null, "expires_at" timestamptz not null, "ip_address" text null, "user_agent" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), constraint "session_pkey" primary key ("id"));`);
    this.addSql(`alter table "session" add constraint "session_token_unique" unique ("token");`);

    this.addSql(`create table "account" ("id" uuid not null, "account_id" text not null, "provider_id" text not null, "user_id" bigint null, "access_token" text null, "refresh_token" text null, "id_token" text null, "access_token_expires_at" timestamptz null, "refresh_token_expires_at" timestamptz null, "scope" text null, "password" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), constraint "account_pkey" primary key ("id"));`);

    this.addSql(`create table "verification" ("id" uuid not null, "identifier" text not null, "value" text not null, "expires_at" timestamptz not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), constraint "verification_pkey" primary key ("id"));`);

    this.addSql(`create table "workspace" ("id" bigserial primary key, "name" varchar(255) not null, "features" text[] not null default '{}', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null);`);
    this.addSql(`create index "workspace_deleted_at_index" on "workspace" ("deleted_at");`);
    this.addSql(`create index "workspace_created_at_index" on "workspace" ("created_at");`);

    this.addSql(`create table "notebook" ("id" bigserial primary key, "title" varchar(255) not null, "description" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, "workspace_id" bigint not null);`);
    this.addSql(`create index "notebook_workspace_id_index" on "notebook" ("workspace_id");`);
    this.addSql(`create index "notebook_deleted_at_index" on "notebook" ("deleted_at");`);
    this.addSql(`create index "notebook_created_at_index" on "notebook" ("created_at");`);

    this.addSql(`create table "notebook_source" ("id" bigserial primary key, "notebook_id" bigint not null, "source_id" bigint not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now());`);
    this.addSql(`create index "notebook_source_created_at_index" on "notebook_source" ("created_at");`);
    this.addSql(`alter table "notebook_source" add constraint "notebook_source_notebook_id_source_id_unique" unique ("notebook_id", "source_id");`);

    this.addSql(`create table "conversation" ("id" bigserial primary key, "title" varchar(255) not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, "notebook_id" bigint not null, "workspace_id" bigint not null);`);
    this.addSql(`create index "conversation_workspace_id_index" on "conversation" ("workspace_id");`);
    this.addSql(`create index "conversation_notebook_id_index" on "conversation" ("notebook_id");`);
    this.addSql(`create index "conversation_deleted_at_index" on "conversation" ("deleted_at");`);
    this.addSql(`create index "conversation_created_at_index" on "conversation" ("created_at");`);

    this.addSql(`create table "workspace_member" ("id" bigserial primary key, "name" varchar(255) not null, "email" varchar(255) null, "searchable_name" tsvector null, "role" text check ("role" in ('OWNER', 'ADMIN', 'MEMBER')) not null default 'MEMBER', "permissions" text[] not null default '{}', "invited_by_id" bigint null, "invited_by_user_name" varchar(255) null, "invite_token" text null, "status" text check ("status" in ('ACTIVE', 'INVITING', 'INVITE_EXPIRED', 'DISABLED')) not null default 'ACTIVE', "invite_expires_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "user_id" bigint null, "workspace_id" bigint not null);`);
    this.addSql(`create index "workspace_member_searchable_name_index" on "public"."workspace_member" using gin("searchable_name");`);
    this.addSql(`create index "workspace_member_workspace_id_index" on "workspace_member" ("workspace_id");`);
    this.addSql(`create index "workspace_member_user_id_index" on "workspace_member" ("user_id");`);
    this.addSql(`create index "workspace_member_created_at_index" on "workspace_member" ("created_at");`);
    this.addSql(`create index "workspace_member_invite_token_index" on "workspace_member" ("invite_token");`);
    this.addSql(`create index "workspace_member_role_index" on "workspace_member" ("role");`);
    this.addSql(`alter table "workspace_member" add constraint "workspace_member_email_workspace_id_unique" unique ("email", "workspace_id");`);
    this.addSql(`alter table "workspace_member" add constraint "workspace_member_invite_token_workspace_id_unique" unique ("invite_token", "workspace_id");`);
    this.addSql(`alter table "workspace_member" add constraint "workspace_member_user_id_workspace_id_unique" unique ("user_id", "workspace_id");`);

    this.addSql(`create table "workspace_member_group" ("id" bigserial primary key, "name" varchar(255) not null, "searchable_name" tsvector null, "description" text null, "searchable_description" tsvector null, "permissions" text[] not null default '{}', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "workspace_id" bigint not null);`);
    this.addSql(`create index "workspace_member_group_searchable_description_index" on "public"."workspace_member_group" using gin("searchable_description");`);
    this.addSql(`create index "workspace_member_group_searchable_name_index" on "public"."workspace_member_group" using gin("searchable_name");`);
    this.addSql(`create index "workspace_member_group_created_at_index" on "workspace_member_group" ("created_at");`);
    this.addSql(`alter table "workspace_member_group" add constraint "workspace_member_group_name_workspace_id_unique" unique ("name", "workspace_id");`);

    this.addSql(`create table "workspace_member_group_member" ("id" bigserial primary key, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "group_id" bigint not null, "member_id" bigint not null);`);
    this.addSql(`create index "workspace_member_group_member_created_at_index" on "workspace_member_group_member" ("created_at");`);
    this.addSql(`alter table "workspace_member_group_member" add constraint "workspace_member_group_member_group_id_member_id_unique" unique ("group_id", "member_id");`);

    this.addSql(`alter table "source_chunk" add constraint "source_chunk_source_id_foreign" foreign key ("source_id") references "source" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table "session" add constraint "session_user_id_foreign" foreign key ("user_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "account" add constraint "account_user_id_foreign" foreign key ("user_id") references "user" ("id") on delete cascade;`);

    this.addSql(`alter table "notebook" add constraint "notebook_workspace_id_foreign" foreign key ("workspace_id") references "workspace" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table "notebook_source" add constraint "notebook_source_notebook_id_foreign" foreign key ("notebook_id") references "notebook" ("id") on update cascade on delete cascade;`);
    this.addSql(`alter table "notebook_source" add constraint "notebook_source_source_id_foreign" foreign key ("source_id") references "source" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table "conversation" add constraint "conversation_notebook_id_foreign" foreign key ("notebook_id") references "notebook" ("id") on update cascade on delete cascade;`);
    this.addSql(`alter table "conversation" add constraint "conversation_workspace_id_foreign" foreign key ("workspace_id") references "workspace" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table "workspace_member" add constraint "workspace_member_invited_by_id_foreign" foreign key ("invited_by_id") references "user" ("id") on update cascade on delete set null;`);
    this.addSql(`alter table "workspace_member" add constraint "workspace_member_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete cascade;`);
    this.addSql(`alter table "workspace_member" add constraint "workspace_member_workspace_id_foreign" foreign key ("workspace_id") references "workspace" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table "workspace_member_group" add constraint "workspace_member_group_workspace_id_foreign" foreign key ("workspace_id") references "workspace" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table "workspace_member_group_member" add constraint "workspace_member_group_member_group_id_foreign" foreign key ("group_id") references "workspace_member_group" ("id") on update cascade on delete cascade;`);
    this.addSql(`alter table "workspace_member_group_member" add constraint "workspace_member_group_member_member_id_foreign" foreign key ("member_id") references "workspace_member" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "source_chunk" drop constraint "source_chunk_source_id_foreign";`);

    this.addSql(`alter table "notebook_source" drop constraint "notebook_source_source_id_foreign";`);

    this.addSql(`alter table "session" drop constraint "session_user_id_foreign";`);

    this.addSql(`alter table "account" drop constraint "account_user_id_foreign";`);

    this.addSql(`alter table "workspace_member" drop constraint "workspace_member_invited_by_id_foreign";`);

    this.addSql(`alter table "workspace_member" drop constraint "workspace_member_user_id_foreign";`);

    this.addSql(`alter table "notebook" drop constraint "notebook_workspace_id_foreign";`);

    this.addSql(`alter table "conversation" drop constraint "conversation_workspace_id_foreign";`);

    this.addSql(`alter table "workspace_member" drop constraint "workspace_member_workspace_id_foreign";`);

    this.addSql(`alter table "workspace_member_group" drop constraint "workspace_member_group_workspace_id_foreign";`);

    this.addSql(`alter table "notebook_source" drop constraint "notebook_source_notebook_id_foreign";`);

    this.addSql(`alter table "conversation" drop constraint "conversation_notebook_id_foreign";`);

    this.addSql(`alter table "workspace_member_group_member" drop constraint "workspace_member_group_member_member_id_foreign";`);

    this.addSql(`alter table "workspace_member_group_member" drop constraint "workspace_member_group_member_group_id_foreign";`);

    this.addSql(`drop table if exists "source" cascade;`);

    this.addSql(`drop table if exists "source_chunk" cascade;`);

    this.addSql(`drop table if exists "user" cascade;`);

    this.addSql(`drop table if exists "session" cascade;`);

    this.addSql(`drop table if exists "account" cascade;`);

    this.addSql(`drop table if exists "verification" cascade;`);

    this.addSql(`drop table if exists "workspace" cascade;`);

    this.addSql(`drop table if exists "notebook" cascade;`);

    this.addSql(`drop table if exists "notebook_source" cascade;`);

    this.addSql(`drop table if exists "conversation" cascade;`);

    this.addSql(`drop table if exists "workspace_member" cascade;`);

    this.addSql(`drop table if exists "workspace_member_group" cascade;`);

    this.addSql(`drop table if exists "workspace_member_group_member" cascade;`);
  }

}
