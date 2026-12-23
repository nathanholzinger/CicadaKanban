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
  createdAt: number;
}

// Derived, read-only — what an item's `position` is actually comparable
// against, computed server-side from isAttached/parentId, the item's project's workflow and its status
// (never stored). Read through `isStub.ts::isStub`, never re-derived from isAttached && parentId.
export type PositionScope = components['schemas']['PositionScope'];

// Whether an item is Backlog, Active or Done. An Attached item's own status can read differently from the
// `effectiveStatus` the API returns for it (wiki item-status §5).
export type ItemStatus = components['schemas']['ItemStatus'];

// An item's saved Tracking choice, Quick or Workflow (wiki item-status §2.2). It's the choice as saved, not the
// tracking in effect: an Attached item, and a Free one whose workflow has no workphase, are tracked by Quick
// whatever they're saved as (wiki item-status §2.3).
export type TrackingMode = components['schemas']['TrackingMode'];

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
  positionScope: PositionScope;
  assigneeType: string | null;
  agentId: string | null;
  isAttached: number;
  // The item's own status, as stored.
  status: ItemStatus;
  // What the item reads as, as the server worked it out when it answered: an Attached item reads the later of
  // its own status and its parent's effective one (wiki item-status §5). The board never draws it, since a
  // parent's later write changes it without touching the item. It places a Free item by `status`, and works a
  // Stub's out from the statuses it holds (`components/workflow/effectiveStatusReaders.ts::effectiveStatusReader`).
  effectiveStatus: ItemStatus;
  // The saved Tracking choice, as stored.
  trackingMode: TrackingMode;
  createdAt: number;
  updatedAt: number;
  // Set for a Done item, Free or Attached, and null for any other. A Free Done item has no position: it is
  // ordered by this field instead.
  completedAt: number | null;
}

// What `POST /workflows` returns: the new workflow and the workphases it starts with.
export interface CreatedWorkflow extends Workflow {
  workphases: Workphase[];
}

export interface WorkflowWithDetails extends Workflow {
  workphases: Workphase[];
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
    // A workflow with no workphase lists its Free Active items here, whatever they're saved as
    // (wiki boards-columns-unsorted §10).
    noWorkphaseItems: Item[];
    needsAttention: boolean;
  };
  // The board's Free Backlog and Done items, and every Attached item whatever its status, which the
  // columns' sub-rows and `unsorted` don't carry. Unordered: the client sorts them.
  backlog: Item[];
  done: Item[];
  attached: Item[];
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
