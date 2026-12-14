export type AgentId =
  | 'orchestrator'
  | 'researcher'
  | 'developer'
  | 'business-manager'
  | 'marketing'
  | 'sales-support'
  | 'analyst';

export type TaskStatus = 'pending' | 'running' | 'awaiting-approval' | 'completed' | 'failed';

export interface Mission {
  id: string;
  objective: string;
  requestedBy: string;
  createdAt: string;
  sensitive: boolean;
}

export interface Task {
  id: string;
  missionId: string;
  agent: AgentId;
  objective: string;
  status: TaskStatus;
  dependencies: string[];
  result?: unknown;
  error?: string;
}

export interface MemoryRecord {
  id: string;
  scope: 'user' | 'project' | 'agent' | 'task' | 'decision';
  key: string;
  value: unknown;
  verified: boolean;
  createdAt: string;
}

export interface EventRecord {
  type: string;
  timestamp: string;
  missionId: string;
  payload: unknown;
}
