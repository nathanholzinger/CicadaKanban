// API shapes come from the server contract. UI rows allow unloaded detail fields;
// request aliases expose only the placement fields used by this client.

import type { components } from './generated';
import type { PositionedWriteResponse } from './shared';

type Schemas = components['schemas'];
type UiItem = Omit<Schemas['Item'], 'positionScope'> &
  Partial<Pick<Schemas['Item'], 'positionScope'>> &
  Partial<Pick<Schemas['ItemDetail'], 'depth'>>;

export type ItemWriteResponse = PositionedWriteResponse<UiItem>;
export type ItemDetailResponse = UiItem &
  Pick<Schemas['ItemDetail'], 'activity'> &
  Partial<Pick<Schemas['ItemDetail'], 'workflowId'>> & { children: UiItem[] };
type CreateFields = Schemas['ItemCreate'];
type UpdateFields = Schemas['ItemUpdate'];
// A create's and an edit's request aliases. The schema leaves a field the routes read by truthiness
// or hand to the database as it comes open (`unknown`), so the aliases name what this client sends
// for it: a string, or null where an edit clears it. A reference is a string here, never null,
// except an item's type and an edit's agent and parent, which the UI sends as null to clear.
export type CreateItemInput = Pick<CreateFields, 'type'> & {
  title: string;
  description?: string;
  assigneeType?: string;
  isAttached?: boolean;
} & { [Field in 'projectId' | 'workphaseId' | 'parentId' | 'agentId']?: NonNullable<CreateFields[Field]> };
export type UpdateItemInput = {
  title?: string;
  description?: string | null;
  assigneeType?: string | null;
} & Pick<UpdateFields, 'agentId' | 'parentId' | 'isAttached'>;
export type MoveItemInput = Pick<Schemas['ItemMoveFields'], 'parentId' | 'isAttached'> & {
  workphaseId?: NonNullable<Schemas['ItemMoveFields']['workphaseId']>;
  anchorId?: Schemas['Id'];
  side?: Schemas['Side'];
};
type ProjectCreateFields = Schemas['ProjectCreate'];
type ProjectUpdateFields = Schemas['ProjectUpdate'];
// A project's request aliases. The schema leaves a description open (`unknown`), so these name what
// this client sends: a string, or null where an edit clears it. A create's parent is a string or left
// out, never null; an edit's is null to move a project to the top level.
export type CreateProjectInput = Pick<ProjectCreateFields, 'name'> & {
  description?: string;
  parentId?: NonNullable<ProjectCreateFields['parentId']>;
};
export type UpdateProjectInput = Pick<ProjectUpdateFields, 'name' | 'parentId'> & { description?: string | null };
export type ProjectWriteResponse = PositionedWriteResponse<Omit<Schemas['ProjectWrite'], 'reindexed'>>;
export type MoveProjectInput = Pick<Schemas['ProjectMoveFields'], 'parentId' | 'prevId' | 'nextId'>;
export type WorkflowListResponse = Schemas['WorkflowList'];
type WorkflowCreateFields = Schemas['WorkflowCreate'];
// A workflow create's request alias. The schema leaves a name open (`unknown`: the route reads it by
// truthiness), so this names what the client sends, a string. A template or a source workflow is a
// string, or left out when the workflow starts with neither, never null.
export type CreateWorkflowInput = Pick<WorkflowCreateFields, 'projectId'> & {
  name: string;
  templateId?: NonNullable<WorkflowCreateFields['templateId']>;
  sourceWorkflowId?: NonNullable<WorkflowCreateFields['sourceWorkflowId']>;
};
type WorkphaseCreateFields = Schemas['WorkphaseCreate'];
// A workphase's request aliases. The schema leaves a name and the flags open (`unknown`: the route reads
// them by truthiness), so these name what this client sends: a string and booleans.
export type CreateWorkphaseInput = Pick<WorkphaseCreateFields, 'workflowId'> & {
  name: string;
  triggersNotification?: boolean;
  isTerminal?: boolean;
};
export type UpdateWorkphaseInput = { name?: string };
export type WorkphaseOrder = Pick<Schemas['ReorderEntry'], 'id' | 'position'>;
type BoardCreateFields = Schemas['BoardCreate'];
type ColumnCreateFields = Schemas['ColumnCreate'];
// A board's and a column's request aliases. The schema leaves a name, a flag and a display mode open
// (`unknown`: the routes read them by truthiness or equality), so these name what this client sends. A
// column edit's range ends are strings here, where the schema leaves them open: the range check is what
// refuses one that isn't a workphase of the board.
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
// An agent's request aliases. The schema leaves a name, a project and the two texts open (`unknown`: the
// routes read them by truthiness and store them as they come), so these name what this client sends: strings.
// A surface is a string here, where the schema holds a create's to the three the UI offers: the form keeps the
// select's value as a string, and the server refuses another with a 400.
export type CreateAgentInput = {
  name: string;
  claudeProjectId: string;
  surface: string;
  repoPath?: string;
  notes?: string;
};
export type UpdateAgentInput = Partial<CreateAgentInput>;
// An attachment's create alias. The schema leaves every field open; the UI offers four types and sends a link.
export type CreateAttachmentInput = { type: string; label: string; externalUrl?: string; filePath?: string };
// An item type's request aliases: a name is a string, and an edit's color is a string or null to clear it.
export type CreateItemTypeInput = { name: string; color?: string };
export type UpdateItemTypeInput = Pick<ItemTypeUpdateFields, 'name'> & { color?: string | null };
// A label's request aliases. The schema leaves a name, a color and an assignment's label open (`unknown`: the
// routes read them by truthiness), so these name what this client sends: strings.
export type CreateLabelInput = { name: string; color: string };
export type AssignLabelInput = { labelId: string };
