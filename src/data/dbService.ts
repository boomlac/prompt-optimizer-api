import { ICrudEntity, ICrudService } from "./crud/crud-service.models";
import { createDbProvider, resolveProvider } from "./db-provider";
import { CreateRecord, dbProvider, ICrudRecord, UpdateRecord } from "./dbModels";




class DbService {
  private readonly dbProvider: ICrudService<ICrudRecord, CreateRecord, UpdateRecord>;

  constructor(provider: dbProvider) {
    this.dbProvider = createDbProvider(provider);
  }

  async create<TEntity extends ICrudEntity>(collection: string, input: Omit<TEntity, "id">): Promise<TEntity> {
    const created = await this.dbProvider.create(collection, input as CreateRecord);
    return created as unknown as TEntity;
  }

  async getById<TEntity extends ICrudEntity>(collection: string, id: string): Promise<TEntity | null> {
    const found = await this.dbProvider.getById(collection, id);
    return found as TEntity | null;
  }

  async list<TEntity extends ICrudEntity>(collection: string): Promise<TEntity[]> {
    const rows = await this.dbProvider.list(collection);
    return rows as unknown as TEntity[];
  }

  async update<TEntity extends ICrudEntity>(
    collection: string,
    id: string,
    input: Partial<Omit<TEntity, "id">>
  ): Promise<TEntity | null> {
    const updated = await this.dbProvider.update(collection, id, input as UpdateRecord);
    return updated as TEntity | null;
  }

  async remove(collection: string, id: string): Promise<boolean> {
    return this.dbProvider.remove(collection, id);
  }
}

export const dbService = new DbService(resolveProvider());
