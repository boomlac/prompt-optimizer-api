export interface ICrudEntity {
  id: string;
}

export interface ICrudService<
  TEntity extends ICrudEntity,
  TCreate = Omit<TEntity, "id">,
  TUpdate = Partial<Omit<TEntity, "id">>
> {
  create(collection: string, input: TCreate): Promise<TEntity>;
  getById(collection: string, id: string): Promise<TEntity | null>;
  list(collection: string): Promise<TEntity[]>;
  update(collection: string, id: string, input: TUpdate): Promise<TEntity | null>;
  remove(collection: string, id: string): Promise<boolean>;
}
