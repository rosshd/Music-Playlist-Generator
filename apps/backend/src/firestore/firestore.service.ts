import { Injectable, Inject } from '@nestjs/common';
import { Firestore } from 'firebase-admin/firestore';

@Injectable()
export class FirestoreService {
  constructor(@Inject('FIRESTORE') private readonly firestore: Firestore) {}

  getCollection(name: string) {
    return this.firestore.collection(name);
  }

  getDocument(collection: string, id: string) {
    return this.firestore.collection(collection).doc(id);
  }
}