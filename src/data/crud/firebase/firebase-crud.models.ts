export interface IFirestoreDocumentSnapshot<T> {
    readonly exists: boolean;
    readonly id: string;
    data(): T | undefined;
}

export interface IFirestoreQuerySnapshot<T> {
    readonly docs: Array<IFirestoreDocumentSnapshot<T>>;
}

export interface IFirestoreDocumentReference<T> {
    readonly id: string;
    get(): Promise<IFirestoreDocumentSnapshot<T>>;
    set(data: T): Promise<void>;
    update(data: Partial<T>): Promise<void>;
    delete(): Promise<void>;
}

export interface IFirestoreCollectionReference<T> {
    doc(id?: string): IFirestoreDocumentReference<T>;
    get(): Promise<IFirestoreQuerySnapshot<T>>;
}

export interface IFirestoreLike {
    collection<T>(name: string): IFirestoreCollectionReference<T>;
}
