import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Global()
@Module({
  providers: [
    {
      provide: 'FIRESTORE',
      useFactory: (configService: ConfigService) => {
        const projectId = configService.get<string>('FIREBASE_PROJECT_ID');
        
        if (!admin.apps.length) {
          admin.initializeApp({
            projectId,
            credential: admin.credential.applicationDefault(),
          });
        }
        
        return admin.firestore();
      },
      inject: [ConfigService],
    },
  ],
  exports: ['FIRESTORE'],
})
export class FirestoreModule {}