import { randomUUID } from 'node:crypto';
import { agents } from './agents.js';
import { InMemoryStore, type MemoryStore } from './memory.js';
import type { EventRecord, Mission, Task } from './types.js';

export class Orchestrator {
  private readonly events: EventRecord[] = [];
  private readonly memory: MemoryStore;

  constructor(memory: MemoryStore = new InMemoryStore()) {
    this.memory = memory;
  }

  async run(objective: string, requestedBy = 'system'): Promise<Mission> {
    const mission: Mission = {
      id: randomUUID(), objective, requestedBy,
      createdAt: new Date().toISOString(),
      sensitive: /delete|payment|publish|production|financial/i.test(objective),
    };
    await this.emit('mission.created', mission.id, mission);
    if (mission.sensitive) {
      await this.emit('mission.awaiting-approval', mission.id, { reason: 'sensitive-operation' });
      return mission;
    }

    const task: Task = {
      id: randomUUID(), missionId: mission.id, agent: 'developer',
      objective, status: 'running', dependencies: [],
    };
    await this.emit('task.started', mission.id, task);
    const result = await agents.developer.execute(task, {
      emit: (type, payload) => this.emit(type, mission.id, payload),
    });
    task.status = 'completed'; task.result = result;
    await this.memory.save({ id: randomUUID(), scope: 'task', key: mission.id, value: result, verified: true, createdAt: new Date().toISOString() });
    await this.emit('mission.completed', mission.id, { taskId: task.id, result });
    return mission;
  }

  health() { return { status: 'ok', agents: Object.keys(agents), events: this.events.length }; }

  private async emit(type: string, missionId: string, payload: unknown): Promise<void> {
    this.events.push({ type, missionId, payload, timestamp: new Date().toISOString() });
  }
}
