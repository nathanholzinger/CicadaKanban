// Drizzle table definitions — source of truth for the data model.

import { sqliteTable, text, integer, real, primaryKey, type AnySQLiteColumn } from 'drizzle-orm/sqlite-core';
import { defaultItemStatus, defaultTrackingMode, itemStatuses, trackingModes } from '../domain/itemStatus.js';

// ============================================================
// Item Types (user-defined, purely descriptive)
// ============================================================

export const itemTypes = sqliteTable('item_types', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  color: text('color'),
  createdAt: integer('created_at').notNull(),
});

// ============================================================
// Workflow Templates (system-seeded blueprints, not project-scoped)
// ============================================================

export const workflowTemplates = sqliteTable('workflow_templates', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: integer('created_at').notNull(),
});

export const workflowTemplatePhases = sqliteTable('workflow_template_phases', {
  id: text('id').primaryKey(),
  templateId: text('template_id')
    .notNull()
    .references(() => workflowTemplates.id),
  name: text('name').notNull(),
  position: real('position').notNull(),
  triggersNotification: integer('triggers_notification').notNull().default(0),
  isTerminal: integer('is_terminal').notNull().default(0),
  createdAt: integer('created_at').notNull(),
});

// ============================================================
// Core Tables
// ============================================================

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  parentId: text('parent_id').references((): AnySQLiteColumn => projects.id), // self-referential: a project's parent
  name: text('name').notNull(),
  description: text('description'),
  position: real('position'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const workflows = sqliteTable('workflows', {
  id: text('id').primaryKey(),
  projectId: text('project_id').references(() => projects.id),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const agents = sqliteTable('agents', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  notes: text('notes'),
  claudeProjectId: text('claude_project_id').notNull(),
  surface: text('surface').notNull(), // app-level: 'chat' | 'code' | 'cowork'
  repoPath: text('repo_path'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const workphases = sqliteTable('workphases', {
  id: text('id').primaryKey(),
  workflowId: text('workflow_id')
    .notNull()
    .references(() => workflows.id),
  name: text('name').notNull(),
  position: real('position').notNull(),
  triggersNotification: integer('triggers_notification').notNull().default(0),
  isTerminal: integer('is_terminal').notNull().default(0),
  createdAt: integer('created_at').notNull(),
});

// ============================================================
// Boards & Columns (UI-layer views over a workflow's workphases)
// ============================================================

export const boards = sqliteTable('boards', {
  id: text('id').primaryKey(),
  workflowId: text('workflow_id')
    .notNull()
    .references(() => workflows.id),
  name: text('name').notNull(),
  position: real('position').notNull(),
  showAttachedChildren: integer('show_attached_children').notNull().default(1),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const columns = sqliteTable('columns', {
  id: text('id').primaryKey(),
  boardId: text('board_id')
    .notNull()
    .references(() => boards.id),
  name: text('name'), // nullable — falls back to a computed displayName from covered workphase(s)
  startWorkphaseId: text('start_workphase_id')
    .notNull()
    .references(() => workphases.id),
  endWorkphaseId: text('end_workphase_id')
    .notNull()
    .references(() => workphases.id),
  displayMode: text('display_mode').notNull().default('merged'), // app-level: 'merged' | 'expanded'
  position: real('position').notNull(),
  createdAt: integer('created_at').notNull(),
});

// No board or column field: a column is a view over workphases, and a board reads its items by project
// (wiki boards-columns-unsorted §2).
export const items = sqliteTable('items', {
  id: text('id').primaryKey(),
  // An item outlives the descriptive/positional things it points at: deleting a
  // type, workphase, or assigned agent nulls the reference rather than the item.
  type: text('type').references(() => itemTypes.id, { onDelete: 'set null' }),
  parentId: text('parent_id'), // soft reference to items.id: no FK, so the subtree is walked in app code
  projectId: text('project_id').references(() => projects.id),
  workphaseId: text('workphase_id').references(() => workphases.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  description: text('description'),
  position: real('position'), // one scalar per item, never per board (wiki item-positioning §1)
  // Set only on a child that follows its parent (nested render, its parent's status);
  // a top-level item's is clear (wiki item-attachment §1). The column default is
  // set, which only a child wants, so every insert states the flag.
  isAttached: integer('is_attached').notNull().default(1),
  // The item's own status, never null (wiki item-status §1). An insert that states none gets
  // `defaultItemStatus`.
  status: text('status', { enum: itemStatuses }).notNull().default(defaultItemStatus),
  // The item's saved Tracking choice, Free or Attached, never null (wiki item-status §2.2). How it's tracked in
  // effect isn't stored: it's worked out from this, the attachment and the workflow (wiki item-status §2.3).
  trackingMode: text('tracking_mode', { enum: trackingModes }).notNull().default(defaultTrackingMode),
  assigneeType: text('assignee_type'), // app-level: 'human' | 'agent'
  agentId: text('agent_id').references(() => agents.id, { onDelete: 'set null' }),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  // Set when the item's own status becomes Done, kept while it stays Done and clear otherwise,
  // Free or Attached (wiki item-status §6). A Free Done item has no `position`: ordering is
  // derived from this field instead (wiki item-positioning §6). An Attached child keeps its
  // position whatever its status.
  completedAt: integer('completed_at'),
});

// ============================================================
// Labels (many-to-many with items)
// ============================================================

// Labels are global (not scoped to a workflow) — a single reusable set shared
// across every project and workflow.
export const labels = sqliteTable('labels', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  color: text('color').notNull(),
  createdAt: integer('created_at').notNull(),
});

export const itemLabels = sqliteTable(
  'item_labels',
  {
    itemId: text('item_id')
      .notNull()
      .references(() => items.id, { onDelete: 'cascade' }),
    labelId: text('label_id')
      .notNull()
      .references(() => labels.id, { onDelete: 'cascade' }),
  },
  table => [primaryKey({ columns: [table.itemId, table.labelId] })],
);

// ============================================================
// Chat (threads + messages for agent conversations)
// ============================================================

export const chatThreads = sqliteTable('chat_threads', {
  id: text('id').primaryKey(),
  itemId: text('item_id')
    .notNull()
    .references(() => items.id, { onDelete: 'cascade' }),
  // Nulls on agent delete so agents stay deletable.
  agentId: text('agent_id').references(() => agents.id, { onDelete: 'set null' }),
  label: text('label'),
  createdAt: integer('created_at').notNull(),
});

export const chatMessages = sqliteTable('chat_messages', {
  id: text('id').primaryKey(),
  threadId: text('thread_id')
    .notNull()
    .references(() => chatThreads.id, { onDelete: 'cascade' }),
  role: text('role').notNull(), // app-level: 'user' | 'assistant'
  content: text('content').notNull(),
  createdAt: integer('created_at').notNull(),
});

// ============================================================
// Attachments (references to external files / local exports)
// ============================================================

export const attachments = sqliteTable('attachments', {
  id: text('id').primaryKey(),
  itemId: text('item_id')
    .notNull()
    .references(() => items.id, { onDelete: 'cascade' }),
  type: text('type').notNull(), // app-level: 'google_doc' | 'github_file' | 'local_file' | 'export'
  label: text('label').notNull(),
  externalUrl: text('external_url'),
  filePath: text('file_path'),
  metadata: text('metadata'), // JSON string
  createdAt: integer('created_at').notNull(),
});

// ============================================================
// Activity Log (system-generated audit trail on items)
// ============================================================

export const activityLog = sqliteTable('activity_log', {
  id: text('id').primaryKey(),
  itemId: text('item_id')
    .notNull()
    .references(() => items.id, { onDelete: 'cascade' }),
  // app-level: 'created' | 'item_status_change' | 'tracking_change' | 'workphase_change' | 'assignment' |
  // 'hierarchy_change' | 'attachment_added' | 'comment' | 'action_triggered'. 'status_change' is legacy: a row written before items
  // had a status holds it for a creation or a workphase move, and reads as it was recorded.
  type: text('type').notNull(),
  content: text('content').notNull(),
  metadata: text('metadata'), // JSON string
  createdAt: integer('created_at').notNull(),
});

// ============================================================
// Notifications
// ============================================================

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  itemId: text('item_id').references(() => items.id, { onDelete: 'cascade' }),
  workflowId: text('workflow_id').references(() => workflows.id),
  message: text('message').notNull(),
  type: text('type').notNull(), // app-level enum
  isRead: integer('is_read').notNull().default(0),
  createdAt: integer('created_at').notNull(),
});
