import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { Role } from '../../common/enums/role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService implements OnApplicationBootstrap {
    constructor(
        @InjectRepository(User)
        private readonly userRepo: EntityRepository<User>,
    ) { }

    async onApplicationBootstrap() {
        try {
            console.log('Checking default users...');
            const defaultUsers = [
                { email: 'admin@zameenx.com', password: 'admin123', role: Role.ADMIN },
                { email: 'owner@zameenx.com', password: 'owner123', role: Role.OWNER },
                { email: 'tenant@zameenx.com', password: 'tenant123', role: Role.TENANT },
            ];

            for (const item of defaultUsers) {
                const existing = await this.findByEmail(item.email);
                if (!existing) {
                    const hashedPassword = await bcrypt.hash(item.password, 10);
                    await this.createUser(item.email, hashedPassword, item.role);
                    console.log(`Seeded user: ${item.email} with role: ${item.role}`);
                } else {
                    console.log(`User already exists: ${item.email}`);
                }
            }
        } catch (error) {
            console.error('Error seeding users:', error);
        }
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepo.findOne({ email });
    }

    async findAll(): Promise<User[]> {
        return this.userRepo.findAll();
    }

    async createUser(
        email: string,
        hashedPassword: string,
        role: Role,
    ): Promise<User> {
        const user = this.userRepo.create({
            email,
            password: hashedPassword,
            role, // ✅ REQUIRED
        });

        await this.userRepo.getEntityManager().persistAndFlush(user);
        return user;
    }

}
