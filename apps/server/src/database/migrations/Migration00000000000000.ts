import { Migration } from '@mikro-orm/migrations';

export class Migration20260106073856 extends Migration {
  override async up(): Promise<void> {
    this.addSql(`CREATE SCHEMA IF NOT EXISTS extensions;`);

    this.addSql(
      `CREATE EXTENSION IF NOT EXISTS pg_jieba WITH SCHEMA extensions;`,
    );

    this.addSql(`CREATE EXTENSION IF NOT EXISTS vector;`);
  }

  override async down(): Promise<void> {}
}
