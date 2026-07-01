import { describe, expect, it } from "vitest";
import { FirebaseCrudService, type IFirestoreLike } from "../src/data/crud/firebase/firebase-crud.service";

interface IUserEntity {
  id: string;
  name: string;
  email: string;
}

type StoredEntity = Record<string, unknown>;

function createFirestoreMock(): IFirestoreLike {
  const state = new Map<string, Map<string, StoredEntity>>();
  let idCounter = 0;

  const getCollection = (name: string): Map<string, StoredEntity> => {
    const existing = state.get(name);
    if (existing) {
      return existing;
    }

    const created = new Map<string, StoredEntity>();
    state.set(name, created);
    return created;
  };

  return {
    collection<T>(name: string) {
      const collectionState = getCollection(name);

      return {
        doc(id?: string) {
          const docId = id ?? `doc_${++idCounter}`;

          return {
            id: docId,
            async get() {
              const data = collectionState.get(docId);
              return {
                exists: Boolean(data),
                id: docId,
                data: () => data as T | undefined
              };
            },
            async set(data: T) {
              collectionState.set(docId, data as unknown as StoredEntity);
            },
            async update(data: Partial<T>) {
              const current = collectionState.get(docId) ?? {};
              collectionState.set(docId, {
                ...current,
                ...(data as unknown as StoredEntity)
              });
            },
            async delete() {
              collectionState.delete(docId);
            }
          };
        },
        async get() {
          const docs = Array.from(collectionState.entries()).map(([docId, data]) => ({
            exists: true,
            id: docId,
            data: () => data as T
          }));

          return { docs };
        }
      };
    }
  };
}

describe("FirebaseCrudService", () => {
  it("supports create, read, update and delete through the shared CRUD contract", async () => {
    const firestore = createFirestoreMock();
    const service = new FirebaseCrudService<IUserEntity, Omit<IUserEntity, "id">, Partial<Omit<IUserEntity, "id">>>(firestore);

    const created = await service.create("users", {
      name: "Grace Hopper",
      email: "grace@example.com"
    });

    expect(created.id).toBeTruthy();

    const fetched = await service.getById("users", created.id);
    expect(fetched).toEqual(created);

    const updated = await service.update("users", created.id, { name: "Grace M. Hopper" });
    expect(updated?.name).toBe("Grace M. Hopper");

    const listed = await service.list("users");
    expect(listed).toHaveLength(1);
    expect(listed[0]?.id).toBe(created.id);

    const removed = await service.remove("users", created.id);
    expect(removed).toBe(true);

    const afterDelete = await service.getById("users", created.id);
    expect(afterDelete).toBeNull();
  });
});
