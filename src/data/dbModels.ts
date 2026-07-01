import { ICrudEntity } from "./crud/crud-service.models";

export interface ICrudRecord extends ICrudEntity {
  [key: string]: unknown;
}

export type CreateRecord = Omit<ICrudRecord, "id">;
export type UpdateRecord = Partial<Omit<ICrudRecord, "id">>;

export type dbProvider = "firebase" | "memory";

export const seedData: Record<string, ICrudRecord[]> = {
  users: [
    { id: "u1", name: "Ada Lovelace", email: "ada@example.com" },
    { id: "u2", name: "Alan Turing", email: "alan@example.com" }
  ]
};