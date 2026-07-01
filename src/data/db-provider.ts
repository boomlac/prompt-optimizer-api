import { ICrudService } from "./crud/crud-service.models";
import { FirebaseCrudService } from "./crud/firebase/firebase-crud.service";
import { InMemoryCrudService } from "./crud/inMemory/inmemory-crud.service";
import { CreateRecord, dbProvider, ICrudRecord, seedData, UpdateRecord } from "./dbModels";
import { env } from "../config/env";
import { getFirebaseFirestoreLike } from "./crud/firebase/firebaseAdmin";

export function resolveProvider(): dbProvider {
  const value = env.dbProvider?.toLowerCase();
  if (value === "memory") {
    return "memory";
  }

  return "firebase";
}

export function createDbProvider(provider: dbProvider): ICrudService<ICrudRecord, CreateRecord, UpdateRecord> {
  if (provider === "memory") {
    return new InMemoryCrudService(seedData);
  }

  const firestore = getFirebaseFirestoreLike();
  if (!firestore) {
    return new InMemoryCrudService(seedData);
  }

  return new FirebaseCrudService<ICrudRecord, CreateRecord, UpdateRecord>(firestore);
}
