import { Migration } from '@mikro-orm/migrations';

export class Migration20260207084405 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "tenant_requirements" ("id" serial primary key, "user_id" int not null, "intent" varchar(255) not null, "property_type" varchar(255) not null, "budget_min" int not null, "budget_max" int not null, "locations" jsonb not null, "preferences" jsonb not null, "created_at" timestamptz not null, "updated_at" timestamptz not null);`);

    this.addSql(`alter table "tenant_requirements" add constraint "tenant_requirements_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade;`);

    this.addSql(`alter table "users" alter column "id" type int using ("id"::int);`);
    this.addSql(`create sequence if not exists "users_id_seq";`);
    this.addSql(`select setval('users_id_seq', (select max("id") from "users"));`);
    this.addSql(`alter table "users" alter column "id" set default nextval('users_id_seq');`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "tenant_requirements" cascade;`);

    this.addSql(`alter table "users" alter column "id" type varchar(255) using ("id"::varchar(255));`);
    this.addSql(`alter table "users" alter column "id" drop default;`);
  }

}
