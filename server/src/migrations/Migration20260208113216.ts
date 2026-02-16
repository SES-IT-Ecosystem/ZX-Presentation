import { Migration } from '@mikro-orm/migrations';

export class Migration20260208113216 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "property_entity" ("id" serial primary key, "title" varchar(255) not null, "location" varchar(255) not null, "price" int not null, "type" varchar(255) not null, "status" varchar(255) not null, "owner_id" int not null, "created_at" timestamptz not null);`);

    this.addSql(`alter table "property_entity" add constraint "property_entity_owner_id_foreign" foreign key ("owner_id") references "users" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "property_entity" cascade;`);
  }

}
