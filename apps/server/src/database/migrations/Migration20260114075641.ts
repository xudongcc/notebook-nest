import { Migration } from '@mikro-orm/migrations';

export class Migration20260114075641 extends Migration {
  override async up(): Promise<void> {
    // 1. 先添加新的 status 列（允许为 null，以便后续更新数据）
    this.addSql(
      `alter table "workspace_member" add column "status" text check ("status" in ('ACTIVE', 'INVITING', 'INVITE_EXPIRED', 'DISABLED'));`,
    );

    // 2. 根据 invite_status 的值更新 status 列
    this.addSql(
      `update "workspace_member" set "status" = 'INVITING' where "invite_status" = 'PENDING';`,
    );
    this.addSql(
      `update "workspace_member" set "status" = 'INVITE_EXPIRED' where "invite_status" = 'EXPIRED';`,
    );
    this.addSql(
      `update "workspace_member" set "status" = 'ACTIVE' where "invite_status" = 'ACCEPTED' or "invite_status" is null;`,
    );

    // 3. 将 status 列设置为 NOT NULL
    this.addSql(
      `alter table "workspace_member" alter column "status" set not null;`,
    );

    // 4. 删除旧的 invite_status 列
    this.addSql(`alter table "workspace_member" drop column "invite_status";`);
  }

  override async down(): Promise<void> {
    // 1. 先添加旧的 invite_status 列（允许为 null）
    this.addSql(
      `alter table "workspace_member" add column "invite_status" text check ("invite_status" in ('PENDING', 'ACCEPTED', 'EXPIRED')) null;`,
    );

    // 2. 根据 status 的值更新 invite_status 列
    this.addSql(
      `update "workspace_member" set "invite_status" = 'PENDING' where "status" = 'INVITING';`,
    );
    this.addSql(
      `update "workspace_member" set "invite_status" = 'EXPIRED' where "status" = 'INVITE_EXPIRED';`,
    );
    this.addSql(
      `update "workspace_member" set "invite_status" = null where "status" = 'ACTIVE';`,
    );
    this.addSql(
      `update "workspace_member" set "invite_status" = null where "status" = 'DISABLED';`,
    );

    // 3. 删除新的 status 列
    this.addSql(`alter table "workspace_member" drop column "status";`);
  }
}
