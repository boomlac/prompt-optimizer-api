import type { ICrudEntity, ICrudService } from "../crud-service.models";

export class InMemoryCrudService<
  TEntity extends ICrudEntity,
  TCreate = Omit<TEntity, "id">,
  TUpdate = Partial<Omit<TEntity, "id">>
> implements ICrudService<TEntity, TCreate, TUpdate>
{
  private readonly store = new Map<string, Map<string, TEntity>>();
  private idCounter = 0;

  constructor(seed?: Record<string, TEntity[]>) {
    if (!seed) {
      return;
    }

    for (const [collection, rows] of Object.entries(seed)) {
      const collectionStore = new Map<string, TEntity>();
      for (const row of rows) {
        collectionStore.set(row.id, row);
      }
      this.store.set(collection, collectionStore);
    }
  }

  async create(collection: string, input: TCreate): Promise<TEntity> {
    const id = `mem_${++this.idCounter}`;
    const created = {
      ...(input as Record<string, unknown>),
      id
    } as TEntity;

    this.getCollectionStore(collection).set(id, created);
    return created;
  }

  async getById(collection: string, id: string): Promise<TEntity | null> {
    return this.getCollectionStore(collection).get(id) ?? null;
  }

  async list(collection: string): Promise<TEntity[]> {
    return Array.from(this.getCollectionStore(collection).values());
  }

  async update(collection: string, id: string, input: TUpdate): Promise<TEntity | null> {
    const collectionStore = this.getCollectionStore(collection);
    const existing = collectionStore.get(id);
    if (!existing) {
      return null;
    }

    const updated = {
      ...existing,
      ...(input as Record<string, unknown>),
      id
    } as TEntity;

    collectionStore.set(id, updated);
    return updated;
  }

  async remove(collection: string, id: string): Promise<boolean> {
    return this.getCollectionStore(collection).delete(id);
  }

  private getCollectionStore(collection: string): Map<string, TEntity> {
    const existing = this.store.get(collection);
    if (existing) {
      return existing;
    }

    const created = new Map<string, TEntity>();
    this.store.set(collection, created);
    return created;
  }
}
