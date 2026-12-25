// API shapes come from the server contract. UI rows allow unloaded detail fields;
// request aliases name what this client sends for each write, as the contract's request narrowed to the
// values and fields the UI offers.

import type { components } from './generated';
import type { PositionedWriteResponse } from './shared';

type Schemas = components['schemas'];
type UiItem = Schemas['Item'] & Partial<Pick<Schemas['ItemDetail'], 'depth'>>;

export type ItemWriteResponse = PositionedWriteResponse<UiItem>;
export type ItemDetailResponse = UiItem &
  Pick<Schemas['ItemDetail'], 'activity'> &
  Pick<Schemas['ItemDetail'], 'effectiveWorkflowId'> & { children: UiItem[] };
type CreateFields = Schemas['ItemCreate'];
type UpdateFields = Schemas['ItemUpdate'];
// A create's and an edit's request aliases. They name what this client sends: a string, or null where an
// edit clears it. A reference is a string here, never null, except an item's type and an edit's agent and
// parent, which the UI sends as null to clear.
export type CreateItemInput = Pick<CreateFields, 'type'> & {
  title: string;
  description?: string;
  assigneeType?: string;
  isAttached?: boolean;
  status?: Schemas['ItemStatus'];
  trackingMode?: Schemas['TrackingMode'];
} & { [Field in 'projectId' | 'workphaseId' | 'parentId' | 'agentId']?: NonNullable<CreateFields[Field]> };
export type UpdateItemInput = {
  title?: string;
  description?: string | null;
  assigneeType?: string | null;
} & Pick<UpdateFields, 'agentId' | 'parentId' | 'isAttached' | 'status' | 'trackingMode'>;
// Where a move puts an item or a project among its siblings: beside `anchorId` on `side`, or with a side
// alone first or last. Never null: a move that names no place leaves both out.
export type PlacementInput = {
  anchorId?: Schemas['Id'];
  side?: Schemas['Side'];
};
export type MoveItemInput = Pick<Schemas['ItemMoveFields'], 'parentId' | 'isAttached' | 'status'> &
  PlacementInput & {
    // A workphase to file the item in, or null to hold none (a Quick-tracked Active item).
    workphaseId?: Schemas['ItemMoveFields']['workphaseId'];
  };
type ProjectCreateFields = Schemas['ProjectCreate'];
type ProjectUpdateFields = Schemas['ProjectUpdate'];
// A project's request aliases. They name what this client sends: a string, or null where an edit clears
// it. A create's parent is a string or left out, never null; an edit's is null to move a project to the
// top level.
export type CreateProjectInput = Pick<ProjectCreateFields, 'name'> & {
  description?: string;
  parentId?: NonNullable<ProjectCreateFields['parentId']>;
};
export type UpdateProjectInput = Pick<ProjectUpdateFields, 'name' | 'parentId'> & { description?: string | null };
export type ProjectWriteResponse = PositionedWriteResponse<Omit<Schemas['ProjectWrite'], 'reindexed'>>;
// A project move's request alias: the parent it goes under, and where among its siblings there, beside an
// anchor or, with a side alone, first or last. Neither keeps its place under the same parent, and puts
// it last under a new one.
export type MoveProjectInput = Pick<Required<Schemas['ProjectMoveFields']>, 'parentId'> & PlacementInput;
export type WorkflowListResponse = Schemas['WorkflowList'];
type WorkflowCreateFields = Schemas['WorkflowCreate'];
// A workflow create's request alias. A template or a source workflow is a string, or left out when the
// workflow starts with neither, never null.
export type CreateWorkflowInput = Pick<WorkflowCreateFields, 'projectId'> & {
  name: string;
  templateId?: NonNullable<WorkflowCreateFields['templateId']>;
  sourceWorkflowId?: NonNullable<WorkflowCreateFields['sourceWorkflowId']>;
};
type WorkphaseCreateFields = Schemas['WorkphaseCreate'];
// A workphase's request aliases: a name is a string and a flag a boolean.
export type CreateWorkphaseInput = Pick<WorkphaseCreateFields, 'workflowId'> & {
  name: string;
  triggersNotification?: boolean;
};
export type UpdateWorkphaseInput = { name?: string };
export type WorkphaseOrder = Pick<Schemas['ReorderEntry'], 'id' | 'position'>;
type BoardCreateFields = Schemas['BoardCreate'];
type ColumnCreateFields = Schemas['ColumnCreate'];
// A board's and a column's request aliases. A column's range ends are workphases of its board: the range
// check refuses one that isn't.
export type CreateBoardInput = Pick<BoardCreateFields, 'workflowId'> & { name: string };
export type UpdateBoardInput = { name?: string; showAttachedChildren?: boolean };
export type CreateColumnInput = Pick<ColumnCreateFields, 'boardId' | 'startWorkphaseId' | 'endWorkphaseId'> & {
  displayMode?: Schemas['ColumnDisplayMode'];
  name?: string | null;
};
export type UpdateColumnInput = {
  startWorkphaseId?: string;
  endWorkphaseId?: string;
  displayMode?: Schemas['ColumnDisplayMode'];
  name?: string | null;
};
export type ColumnOrder = Pick<Schemas['ReorderEntry'], 'id' | 'position'>;
type ItemTypeUpdateFields = Schemas['ItemTypeUpdate'];
// An agent's request aliases: a name, a project and the two texts are strings. A surface is a string here,
// where the schema holds a create's to the three the UI offers: the form keeps the select's value as a
// string, and the server refuses another with a 400.
export type CreateAgentInput = {
  name: string;
  claudeProjectId: string;
  surface: string;
  repoPath?: string;
  notes?: string;
};
export type UpdateAgentInput = Partial<CreateAgentInput>;
// An attachment's create alias. The UI offers four types and sends a link.
export type CreateAttachmentInput = { type: string; label: string; externalUrl?: string; filePath?: string };
// An item type's request aliases: a name is a string, and an edit's color is a string or null to clear it.
export type CreateItemTypeInput = { name: string; color?: string };
export type UpdateItemTypeInput = Pick<ItemTypeUpdateFields, 'name'> & { color?: string | null };
// A label's request aliases: a name, a color and an assignment's label are strings.
export type CreateLabelInput = { name: string; color: string };
export type AssignLabelInput = { labelId: string };
