import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { FirestoreFeatureModule } from '../firestore/firestore-feature.module';

@Module({
  imports: [ConfigModule, FirestoreFeatureModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}