import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { FirebaseAuthStrategy } from './firebase-auth.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'firebase' }),
  ],
  providers: [FirebaseAuthStrategy],
  exports: [PassportModule],
})
export class AuthModule {}