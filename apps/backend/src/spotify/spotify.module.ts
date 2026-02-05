import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SpotifyController } from './spotify.controller';
import { SpotifyService } from './spotify.service';
import { FirestoreFeatureModule } from '../firestore/firestore-feature.module';

@Module({
  imports: [ConfigModule, FirestoreFeatureModule],
  controllers: [SpotifyController],
  providers: [SpotifyService],
})
export class SpotifyModule {}