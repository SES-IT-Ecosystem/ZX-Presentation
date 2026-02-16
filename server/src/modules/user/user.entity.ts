import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { Role } from '../../common/enums/role.enum';

@Entity({ tableName: 'users' })
export class User {

  @PrimaryKey()
  id!: number;

  @Property({ unique: true })
  email!: string;

  @Property()
  password!: string;

  // ✅ Must be provided explicitly (business logic)
  @Property()
  role!: Role;

  // ✅ DB default exists → make optional in TS
  @Property({ default: true })
  is_active?: boolean;

  // ✅ DB default exists → make optional in TS
  @Property({ onCreate: () => new Date() })
  created_at?: Date;
}
