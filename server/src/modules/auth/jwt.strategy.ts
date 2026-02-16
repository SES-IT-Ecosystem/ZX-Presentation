import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config'; // 1. Import ConfigService

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  // 2. Inject ConfigService in constructor
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 3. Get secret from ConfigService (Guaranteed to match AuthModule)
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  validate(payload: any) {
    return payload; 
  }
}