import type { ICrudEntity, ICrudService } from "../crud-service.models";
import { IFirestoreLike } from "./firebase-crud.models";


export class FirebaseCrudService<
  TEntity extends ICrudEntity,
  TCreate = Omit<TEntity, "id">,
  TUpdate = Partial<Omit<TEntity, "id">>
> implements ICrudService<TEntity, TCreate, TUpdate>
{
  constructor(private readonly firestore: IFirestoreLike) {}

  async create(collection: string, input: TCreate): Promise<TEntity> {
    const collectionRef = this.firestore.collection<TEntity>(collection);
    const documentRef = collectionRef.doc();

    const created = {
      ...(input as Record<string, unknown>),
      id: documentRef.id
    } as TEntity;

    await documentRef.set(created);
    return created;
  }

  async getById(collection: string, id: string): Promise<TEntity | null> {
    const snapshot = await this.firestore.collection<TEntity>(collection).doc(id).get();
    if (!snapshot.exists) {
      return null;
    }

    const data = snapshot.data();
    if (!data) {
      return null;
    }

    return {
      ...data,
      id: snapshot.id
    } as TEntity;
  }

  async list(collection: string): Promise<TEntity[]> {
    const snapshot = await this.firestore.collection<TEntity>(collection).get();
    return snapshot.docs
      .map((doc) => {
        const data = doc.data();
        if (!data) {
          return null;
        }

        return {
          ...data,
          id: doc.id
        } as TEntity;
      })
      .filter((doc): doc is TEntity => doc !== null);
  }

  async update(collection: string, id: string, input: TUpdate): Promise<TEntity | null> {
    const documentRef = this.firestore.collection<TEntity>(collection).doc(id);
    const existing = await documentRef.get();
    if (!existing.exists) {
      return null;
    }

    await documentRef.update(input as Partial<TEntity>);
    return this.getById(collection, id);
  }

  async remove(collection: string, id: string): Promise<boolean> {
    const documentRef = this.firestore.collection<TEntity>(collection).doc(id);
    const existing = await documentRef.get();
    if (!existing.exists) {
      return false;
    }

    await documentRef.delete();
    return true;
  }
}
