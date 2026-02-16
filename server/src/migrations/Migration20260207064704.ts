import { Migration } from '@mikro-orm/migrations';

export class Migration20260207064704 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`
      create table "users" (
        "id" serial primary key,
        "email" varchar(255) not null,
        "password" varchar(255) not null,
        "role" varchar(255) not null,
        "is_active" boolean not null default true,
        "created_at" timestamptz not null
      );
    `);

    this.addSql(`
      alter table "users"
      add constraint "users_email_unique" unique ("email");
    `);
  }

  override async down(): Promise<void> {
    this.addSql('drop table if exists "users" cascade;');
  }
}
