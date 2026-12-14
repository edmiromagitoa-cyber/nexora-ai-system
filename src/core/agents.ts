import type { AgentId, Task } from './types.js';

export interface AgentContext {
  emit: (type: string, payload: unknown) => Promise<void>;
}

export interface Agent {
  id: AgentId;
  responsibilities: string[];
  execute(task: Task, context: AgentContext): Promise<unknown>;
}

const createAgent = (id: AgentId, responsibilities: string[]): Agent => ({
  id,
  responsibilities,
  async execute(task, context) {
    await context.emit('agent.started', { agent: id, taskId: task.id });
    const result = { agent: id, taskId: task.id, status: 'capability-ready', objective: task.objective };
    await context.emit('agent.completed', result);
    return result;
  },
});

export const agents: Record<AgentId, Agent> = {
  orchestrator: createAgent('orchestrator', ['understand', 'plan', 'delegate', 'verify']),
  researcher: createAgent('researcher', ['research', 'source evaluation', 'evidence reports']),
  developer: createAgent('developer', ['implementation', 'testing', 'debugging', 'review']),
  'business-manager': createAgent('business-manager', ['operations', 'planning', 'opportunities']),
  marketing: createAgent('marketing', ['campaigns', 'copy', 'creative evaluation']),
  'sales-support': createAgent('sales-support', ['qualification', 'customer communication', 'retention']),
  analyst: createAgent('analyst', ['KPIs', 'anomaly detection', 'performance analysis']),
};
