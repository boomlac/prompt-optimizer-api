import { cert, getApps as getAdminApps, initializeApp as initializeAdminApp, type App as AdminApp } from "firebase-admin/app";
import { getFirestore as getAdminFirestore, type Firestore as AdminFirestore } from "firebase-admin/firestore";
import { getApps as getWebApps, initializeApp as initializeWebApp, type FirebaseApp as WebApp } from "firebase/app";
import {
  collection as webCollection,
  deleteDoc as webDeleteDoc,
  doc as webDoc,
  getDoc as webGetDoc,
  getDocs as webGetDocs,
  getFirestore as getWebFirestore,
  setDoc as webSetDoc,
  updateDoc as webUpdateDoc,
  type Firestore as WebFirestore
} from "firebase/firestore";
import { env } from "../../../config/env";
import { IFirestoreLike } from "./firebase-crud.models";

interface IServiceAccountShape {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

interface IWebFirebaseConfig {
  apiKey: string;
  projectId: string;
  appId: string;
  authDomain?: string;
  databaseURL?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

type FirebaseMode = "admin" | "web";
type FirebaseContext =
  | { mode: "admin"; app: AdminApp; db: AdminFirestore }
  | { mode: "web"; app: WebApp; db: WebFirestore };

function parseServiceAccountJson(serviceAccountJson?: string): IServiceAccountShape | null {
  if (!serviceAccountJson) {
    return null;
  }

  try {
    const parsed = JSON.parse(serviceAccountJson) as {
      project_id?: string;
      client_email?: string;
      private_key?: string;
    };

    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
      return null;
    }

    return {
      projectId: parsed.project_id,
      clientEmail: parsed.client_email,
      privateKey: parsed.private_key.replace(/\\n/g, "\n")
    };
  } catch {
    return null;
  }
}

function parseServiceAccountValues(
  projectId?: string,
  clientEmail?: string,
  privateKey?: string
): IServiceAccountShape | null {
  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey: privateKey.replace(/\\n/g, "\n")
  };
}

function getFirebaseMode(): FirebaseMode {
  return env.firebaseSdkMode.toLowerCase() === "web" ? "web" : "admin";
}

function getAdminConfig(): IServiceAccountShape | null {
  return parseServiceAccountJson(env.firebaseServiceAccountJson) ??
    parseServiceAccountValues(env.firebaseProjectId, env.firebaseClientEmail, env.firebasePrivateKey);
}

function getWebConfig(): IWebFirebaseConfig | null {
  if (!env.firebaseWebApiKey || !env.firebaseWebProjectId || !env.firebaseWebAppId) {
    return null;
  }

  return {
    apiKey: env.firebaseWebApiKey,
    projectId: env.firebaseWebProjectId,
    appId: env.firebaseWebAppId,
    authDomain: env.firebaseWebAuthDomain,
    databaseURL: env.firebaseWebDatabaseURL,
    storageBucket: env.firebaseWebStorageBucket,
    messagingSenderId: env.firebaseWebMessagingSenderId
  };
}

function initializeAdminContext(): FirebaseContext | null {
  const existing = getAdminApps()[0];
  if (existing) {
    return { mode: "admin", app: existing, db: getAdminFirestore(existing) };
  }

  const config = getAdminConfig();
  if (config) {
    const app = initializeAdminApp({ credential: cert(config) });
    return { mode: "admin", app, db: getAdminFirestore(app) };
  }

  if (!env.googleApplicationCredentials) {
    return null;
  }

  const app = initializeAdminApp();
  return { mode: "admin", app, db: getAdminFirestore(app) };
}

function initializeWebContext(): FirebaseContext | null {
  const existing = getWebApps()[0];
  if (existing) {
    return { mode: "web", app: existing, db: getWebFirestore(existing) };
  }

  const config = getWebConfig();
  if (!config) {
    return null;
  }

  const app = initializeWebApp(config);
  return { mode: "web", app, db: getWebFirestore(app) };
}

function initializeFirebaseContext(): FirebaseContext | null {
  return getFirebaseMode() === "web" ? initializeWebContext() : initializeAdminContext();
}

function buildAdminFirestoreLike(db: AdminFirestore): IFirestoreLike {
  return {
    collection<T>(name: string) {
      const collectionRef = db.collection(name);

      return {
        doc(id?: string) {
          const documentRef = id ? collectionRef.doc(id) : collectionRef.doc();

          return {
            id: documentRef.id,
            async get() {
              const snapshot = await documentRef.get();
              return {
                exists: snapshot.exists,
                id: snapshot.id,
                data: () => snapshot.data() as T | undefined
              };
            },
            async set(data: T) {
              await documentRef.set(data as Record<string, unknown>);
            },
            async update(data: Partial<T>) {
              await documentRef.update(data as Record<string, unknown>);
            },
            async delete() {
              await documentRef.delete();
            }
          };
        },
        async get() {
          const snapshot = await collectionRef.get();
          return {
            docs: snapshot.docs.map((doc) => ({
              exists: doc.exists,
              id: doc.id,
              data: () => doc.data() as T
            }))
          };
        }
      };
    }
  };
}

function buildWebFirestoreLike(db: WebFirestore): IFirestoreLike {
  return {
    collection<T>(name: string) {
      const collectionRef = webCollection(db, name);

      return {
        doc(id?: string) {
          const documentRef = id ? webDoc(collectionRef, id) : webDoc(collectionRef);

          return {
            id: documentRef.id,
            async get() {
              const snapshot = await webGetDoc(documentRef);
              return {
                exists: snapshot.exists(),
                id: snapshot.id,
                data: () => snapshot.data() as T | undefined
              };
            },
            async set(data: T) {
              await webSetDoc(documentRef, data as Record<string, unknown>);
            },
            async update(data: Partial<T>) {
              await webUpdateDoc(documentRef, data as Record<string, unknown>);
            },
            async delete() {
              await webDeleteDoc(documentRef);
            }
          };
        },
        async get() {
          const snapshot = await webGetDocs(collectionRef);
          return {
            docs: snapshot.docs.map((doc) => ({
              exists: doc.exists(),
              id: doc.id,
              data: () => doc.data() as T
            }))
          };
        }
      };
    }
  };
}

const firebaseContext = initializeFirebaseContext();

export const fbApp = firebaseContext?.app ?? null;
export const db = firebaseContext?.db ?? null;

export function getFirebaseFirestoreLike(): IFirestoreLike | null {
  if (!firebaseContext) {
    return null;
  }

  return firebaseContext.mode === "web"
    ? buildWebFirestoreLike(firebaseContext.db)
    : buildAdminFirestoreLike(firebaseContext.db);
}