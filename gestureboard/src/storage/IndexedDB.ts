import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { BoardElement } from '../types';

interface GestureBoardDB extends DBSchema {
  projects: {
    key: string;
    value: {
      id: string;
      name: string;
      updatedAt: number;
      elements: BoardElement[];
      thumbnail?: string;
    };
  };
}

class StorageService {
  private dbName = 'gestureboard-db';
  private version = 1;
  private dbPromise: Promise<IDBPDatabase<GestureBoardDB>>;

  constructor() {
    this.dbPromise = openDB<GestureBoardDB>(this.dbName, this.version, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          db.createObjectStore('projects', { keyPath: 'id' });
        }
      },
    });
  }

  async saveProject(id: string, name: string, elements: BoardElement[], thumbnail?: string) {
    const db = await this.dbPromise;
    await db.put('projects', {
      id,
      name,
      updatedAt: Date.now(),
      elements,
      thumbnail
    });
  }

  async loadProject(id: string) {
    const db = await this.dbPromise;
    return await db.get('projects', id);
  }

  async getAllProjects() {
    const db = await this.dbPromise;
    return await db.getAll('projects');
  }

  async deleteProject(id: string) {
    const db = await this.dbPromise;
    await db.delete('projects', id);
  }
}

export const storage = new StorageService();
