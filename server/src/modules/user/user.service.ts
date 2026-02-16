import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepo: EntityRepository<User>,
    ) { }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepo.findOne({ email });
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
