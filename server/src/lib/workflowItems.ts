// getBoardScopeItems (a workflow's items: every item of a project that uses it),
// getProjectsUsingWorkflow, projectsInheritingFrom, effectiveWorkflowIdForProject, workflowIdForWorkphase,
// firstWorkphaseOf.

import { db, type Tx } from '../db/index.js';
import { items, projects, workflows, workphases } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { ancestorsOf } from './itemTree.js';
import { workphasesInOrder } from './workphaseOrder.js';

type ItemRow = typeof items.$inferSelect;

// The project ids whose EFFECTIVE workflow is `workflowId`: the workflow's own
// project plus descendant projects that inherit it (i.e. no project between them
// and the owner has its own workflow). The same inheritance as the client's
// `App.tsx::effectiveWorkflow`, on the server so the board read path can scope by project.
export function getProjectsUsingWorkflow(workflowId: string, tx?: Tx): Set<string> {
  const workflow = (tx ?? db)
    .select({ projectId: workflows.projectId })
    .from(workflows)
    .where(eq(workflows.id, workflowId))
    .get();
  const ownerProjectId = workflow?.projectId ?? null;
  return ownerProjectId ? projectsInheritingFrom(ownerProjectId, tx) : new Set();
}

// `rootProjectId` and the descendant projects that use whatever workflow it uses through it: each one below
// it until a project that owns a workflow of its own, which breaks inheritance for its subtree.
export function projectsInheritingFrom(rootProjectId: string, tx?: Tx): Set<string> {
  const e = tx ?? db;
  const result = new Set<string>();
  const allProjects = e.select({ id: projects.id, parentId: projects.parentId }).from(projects).all();
  const childrenByParent = new Map<string, string[]>();
  for (const p of allProjects) {
    if (!p.parentId) continue;
    const list = childrenByParent.get(p.parentId) ?? [];
    list.push(p.id);
    childrenByParent.set(p.parentId, list);
  }
  // A project that owns any workflow of its own breaks inheritance for its subtree.
  const ownsWorkflow = new Set(
    e
      .select({ projectId: workflows.projectId })
      .from(workflows)
      .all()
      .map(w => w.projectId)
      .filter((id): id is string => id !== null),
  );

  result.add(rootProjectId);
  const queue = [rootProjectId];
  while (queue.length > 0) {
    const parentId = queue.shift()!;
    for (const childId of childrenByParent.get(parentId) ?? []) {
      if (ownsWorkflow.has(childId)) continue; // child uses its own workflow
      if (!result.has(childId)) {
        result.add(childId);
        queue.push(childId);
      }
    }
  }
  return result;
}

// The workflow a project uses: the one it owns, or the nearest ancestor project's
// (wiki project-tree §10), or null when no project up the chain owns one, or when `projectId` is
// null (no project). The inverse of getProjectsUsingWorkflow for one project. The
// foreign-workphase check compares a workphase's workflow against it, and the cross-workflow check
// compares one project's against another's.
export function effectiveWorkflowIdForProject(projectId: string | null, tx?: Tx): string | null {
  if (projectId === null) return null;
  const e = tx ?? db;
  const lineage = [projectId, ...ancestorsOf(projects, projectId, tx).map(project => project.id)];
  for (const id of lineage) {
    const owned = e.select({ id: workflows.id }).from(workflows).where(eq(workflows.projectId, id)).get();
    if (owned) return owned.id;
  }
  return null;
}

// The workflow a workphase belongs to, or null when it names no row.
export function workflowIdForWorkphase(workphaseId: string, tx?: Tx): string | null {
  const workphase = (tx ?? db)
    .select({ workflowId: workphases.workflowId })
    .from(workphases)
    .where(eq(workphases.id, workphaseId))
    .get();
  return workphase?.workflowId ?? null;
}

// The workphase an item entering Active starts at: the workflow's first one, or null when it has
// none (wiki item-status §4.3).
export function firstWorkphaseOf(workflowId: string, tx?: Tx): { id: string } | null {
  return workphasesInOrder(workflowId, tx ?? db)[0] ?? null;
}

// Every item belonging to the projects whose effective workflow is this one, in every status and
// whatever workphase it holds or lacks (wiki boards-columns-unsorted §3a). A stored workphase can't say
// which workflow an item belongs to (wiki item-status §2.1), so membership is by project: the one
// membership the board and the workflow's item list both read.
export function getBoardScopeItems(workflowId: string): ItemRow[] {
  const projectIds = getProjectsUsingWorkflow(workflowId);
  if (projectIds.size === 0) return [];
  const allItems = db.select().from(items).all();
  return allItems.filter(i => i.projectId !== null && projectIds.has(i.projectId));
}
