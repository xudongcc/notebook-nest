import { Migration } from '@mikro-orm/migrations';

export class Migration20260109084732 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "workspace_member" alter column "searchable_name" type tsvector using ("searchable_name"::tsvector);`);

    this.addSql(`alter table "workspace_member_group" add column "searchable_name" tsvector null, add column "searchable_description" tsvector null;`);
    this.addSql(`create index "workspace_member_group_searchable_description_index" on "public"."workspace_member_group" using gin("searchable_description");`);
    this.addSql(`create index "workspace_member_group_searchable_name_index" on "public"."workspace_member_group" using gin("searchable_name");`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "workspace_member" alter column "searchable_name" type varchar(255) using ("searchable_name"::varchar(255));`);

    this.addSql(`drop index "workspace_member_group_searchable_description_index";`);
    this.addSql(`drop index "workspace_member_group_searchable_name_index";`);
    this.addSql(`alter table "workspace_member_group" drop column "searchable_name", drop column "searchable_description";`);
  }

}
