import type { Agent } from '../types';
import type { CreateAgentInput, UpdateAgentInput } from './transportTypes';
import { apiJson, apiVoid } from './shared';

// The rows stay the hand-written `Agent`, whose surface is the three the UI names where the wire's is a
// string (an edit can store an empty one); `generationBoundary.test.ts` checks the two agree otherwise.
export function fetchAgents(): Promise<Agent[]> {
  return apiJson('/agents', undefined, 'Failed to fetch agents');
}

export function createAgent(data: CreateAgentInput): Promise<Agent> {
  return apiJson('/agents', { method: 'POST', body: data }, 'Failed to create agent');
}

export function updateAgent(id: string, data: UpdateAgentInput): Promise<Agent> {
  return apiJson(`/agents/${id}`, { method: 'PUT', body: data }, 'Failed to update agent');
}

export function deleteAgent(id: string): Promise<void> {
  return apiVoid(`/agents/${id}`, { method: 'DELETE' }, 'Failed to delete agent');
}
