import { Module } from '@nestjs/common';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';
import { FirestoreFeatureModule } from '../firestore/firestore-feature.module';

@Module({
  imports: [FirestoreFeatureModule],
  controllers: [RoomsController],
  providers: [RoomsService],
})
export class RoomsModule {}