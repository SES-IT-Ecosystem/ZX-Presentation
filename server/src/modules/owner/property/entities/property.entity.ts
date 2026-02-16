import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { User } from '../../../user/user.entity';

@Entity()
export class PropertyEntity {

  @PrimaryKey()
  id!: number;

  @Property()
  title!: string;

  @Property()
  location!: string;

  // ✅ FIX: Change database type to 'bigint' to support large numbers (trillions)
  @Property({ type: 'bigint' }) 
  price!: number; 

  @Property()
  type!: string;

  @Property({ default: 'available' })
  status!: 'available' | 'rented';

  @ManyToOne(() => User)
  owner!: User;

  @Property()
  createdAt?: Date = new Date(); 

  @Property({ onUpdate: () => new Date() })
  updatedAt?: Date = new Date();
}