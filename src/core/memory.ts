import type { MemoryRecord } from './types.js';

export interface MemoryStore {
  save(record: MemoryRecord): Promise<void>;
  search(query: string, scope?: MemoryRecord['scope']): Promise<MemoryRecord[]>;
}

export class InMemoryStore implements MemoryStore {
  private readonly records: MemoryRecord[] = [];

  async save(record: MemoryRecord): Promise<void> {
    this.records.push(record);
  }

  async search(query: string, scope?: MemoryRecord['scope']): Promise<MemoryRecord[]> {
    const q = query.toLowerCase();
    return this.records.filter((record) =>
      (!scope || record.scope === scope) &&
      `${record.key} ${JSON.stringify(record.value)}`.toLowerCase().includes(q),
    );
  }
}
