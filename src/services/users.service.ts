import type { ICreateUserInput, IUser } from "../models/users.types";
import { dbService } from "../data/dbService";

const usersCollection = "users";

export async function listUsers(): Promise<IUser[]> {
  return dbService.list<IUser>(usersCollection);
}

export async function createUser(input: ICreateUserInput): Promise<IUser> {
  return dbService.create<IUser>(usersCollection, input);
}
