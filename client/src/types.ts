// UI/domain models. Each row written out here is held to the contract's declaration by
// `server/tests/contracts/generationBoundary.test.ts`: equal to it, or narrower where the UI names fewer
// values or leaves a field optional. Shared vocabulary derives from the generated declarations.

import type { components } from './api/generated';

export interface Project {
  id: string;
  parentId: string | null;
  name: string;
  description: string | null;
  position: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface ItemType {
  id: string;
  name: string;
  color: string | null;
  createdAt: number;
}

export interface Workflow {
  id: string;
  projectId: string | null;
  name: string;
  description: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Workphase {
  id: string;
  workflowId: string;
  name: string;
  position: number;
  triggersNotification: number;
  isTerminal: number;
  createdAt: number;
}

// Derived, read-only — what an item's `position` is actually comparable
// against, computed server-side from isAttached/parentId/workphaseId/
// workphase.isTerminal (never stored). Read through `isStub.ts::isStub`,
// never re-derived from isAttached && parentId.
export type PositionScope = components['schemas']['PositionScope'];

// The item's own status, as the API returns it.
export type ItemStatus = components['schemas']['ItemStatus'];

export interface Item {
  id: string;
  type: string | null;
  parentId: string | null;
  depth?: number;
  projectId: string | null;
  workphaseId: string | null;
  title: string;
  description: string | null;
  position: number | null;
  // Optional in the type, though every API response carries it and
  // `test/itemFixture.ts::makeItem` always sets it.
  positionScope?: PositionScope;
  assigneeType: string | null;
  agentId: string | null;
  isAttached: number;
  status: ItemStatus;
  createdAt: number;
  updatedAt: number;
  // Set when a detached/root item's workphase became terminal (done); null
  // otherwise, and never set on an attached child. A detached/root item
  // with completedAt set has no position — ordered by this field instead.
  // Attached children keep their position regardless of their (cascaded)
  // workphase's status.
  completedAt: number | null;
}

// What `POST /workflows` returns: the new workflow and the workphases it starts with. A new
// workflow has no items, so the response carries none (`WorkflowWithDetails` is the GET's).
export interface CreatedWorkflow extends Workflow {
  workphases: Workphase[];
}

export interface WorkflowWithDetails extends Workflow {
  workphases: Workphase[];
  items: Item[];
}

export interface Board {
  id: string;
  workflowId: string;
  name: string;
  position: number;
  showAttachedChildren: number;
  createdAt: number;
  updatedAt: number;
}

export type ColumnDisplayMode = components['schemas']['ColumnDisplayMode'];

export interface ColumnSubRow {
  workphase: Workphase;
  items: Item[];
}

// Raw DB row shape — what POST /api/columns and PUT /api/columns/:id return.
// Mirrors `columnRanges.ts::ColumnRow` on the server.
export interface ColumnRow {
  id: string;
  boardId: string;
  name: string | null;
  startWorkphaseId: string;
  endWorkphaseId: string;
  displayMode: ColumnDisplayMode;
  position: number;
  createdAt: number;
}

// Resolved shape — only GET /api/boards/:id produces the extra fields below.
export interface Column extends ColumnRow {
  displayName: string;
  broken: boolean;
  entryWorkphaseId: string;
  subRows: ColumnSubRow[];
}

export interface BoardWithDetails extends Board {
  columns: Column[];
  unsorted: {
    uncovered: ColumnSubRow[];
    invalidItems: Item[];
    needsAttention: boolean;
  };
  // The hierarchy depth cap the API enforces on every reparent. Read here
  // for drag-target classification; never hard-coded client-side.
  itemDepthCap: number;
}

export interface WorkflowTemplatePhase {
  id: string;
  templateId: string;
  name: string;
  position: number;
  triggersNotification: number;
  isTerminal: number;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string | null;
  workphases: WorkflowTemplatePhase[];
}

export interface Agent {
  id: string;
  name: string;
  notes: string | null;
  claudeProjectId: string;
  surface: 'chat' | 'code' | 'cowork';
  repoPath: string | null;
  createdAt: number;
  updatedAt: number;
}

export type ActivityLogEntry = components['schemas']['Activity'];

// What `GET /items/:id` answers, as the Sheet holds it: the one declaration `api/items.ts::fetchItem`
// returns, with the UI row's optional fields.
export type { ItemDetailResponse as ItemDetail } from './api/transportTypes';

export interface Attachment {
  id: string;
  itemId: string;
  type: 'google_doc' | 'github_file' | 'local_file' | 'export';
  label: string;
  externalUrl: string | null;
  filePath: string | null;
  metadata: string | null;
  createdAt: number;
}

// Labels are global — not scoped to a workflow.
export interface Label {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface Notification {
  id: string;
  itemId: string | null;
  workflowId: string | null;
  message: string;
  type: string;
  isRead: number;
  createdAt: number;
}
