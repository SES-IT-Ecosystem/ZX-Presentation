import { Migration } from '@mikro-orm/migrations';

export class Migration20260207091720_fix_tenant_timestamps extends Migration {

  override async up(): Promise<void> {
    this.addSql(`
      alter table "tenant_requirements"
      alter column "created_at" set default now(),
      alter column "updated_at" set default now();
    `);
  }

  override async down(): Promise<void> {
    this.addSql(`
      alter table "tenant_requirements"
      alter column "created_at" drop default,
      alter column "updated_at" drop default;
    `);
  }

}
