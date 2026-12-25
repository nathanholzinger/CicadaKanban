// Generated from openapi.ts::createContractDocument; do not edit.
export interface paths {
  '/api/items/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['getItem'];
    put: operations['updateItem'];
    post?: never;
    delete: operations['deleteItem'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/items': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations['createItem'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/items/{id}/move': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations['moveItem'];
    trace?: never;
  };
  '/api/items/{id}/comments': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations['createItemComment'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/projects': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listProjects'];
    put?: never;
    post: operations['createProject'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/projects/depth-cap': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['getProjectDepthCap'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/projects/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['getProject'];
    put: operations['updateProject'];
    post?: never;
    delete: operations['deleteProject'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/projects/{id}/move': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations['moveProject'];
    trace?: never;
  };
  '/api/workflows': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listWorkflows'];
    put?: never;
    post: operations['createWorkflow'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/workflows/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['getWorkflow'];
    put: operations['updateWorkflow'];
    post?: never;
    delete: operations['deleteWorkflow'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/workflows/{id}/items': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listWorkflowItems'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/workphases': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations['createWorkphase'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/workphases/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: operations['updateWorkphase'];
    post?: never;
    delete: operations['deleteWorkphase'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/workphases/reorder': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations['reorderWorkphases'];
    trace?: never;
  };
  '/api/columns': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post: operations['createColumn'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/columns/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: operations['updateColumn'];
    post?: never;
    delete: operations['deleteColumn'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/columns/reorder': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations['reorderColumns'];
    trace?: never;
  };
  '/api/boards': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listBoards'];
    put?: never;
    post: operations['createBoard'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/boards/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['getBoard'];
    put: operations['updateBoard'];
    post?: never;
    delete: operations['deleteBoard'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/agents': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listAgents'];
    put?: never;
    post: operations['createAgent'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/agents/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: operations['updateAgent'];
    post?: never;
    delete: operations['deleteAgent'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/attachments/item/{itemId}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listItemAttachments'];
    put?: never;
    post: operations['createItemAttachment'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/attachments/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete: operations['deleteAttachment'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/item-types': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listItemTypes'];
    put?: never;
    post: operations['createItemType'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/item-types/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put: operations['updateItemType'];
    post?: never;
    delete: operations['deleteItemType'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/labels': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listLabels'];
    put?: never;
    post: operations['createLabel'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/labels/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete: operations['deleteLabel'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/labels/item/{itemId}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listItemLabels'];
    put?: never;
    post: operations['assignItemLabel'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/labels/item/{itemId}/{labelId}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete: operations['unassignItemLabel'];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/notifications': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listNotifications'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/notifications/read-all': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations['readAllNotifications'];
    trace?: never;
  };
  '/api/notifications/{id}/read': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch: operations['readNotification'];
    trace?: never;
  };
  '/api/workflow-templates': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['listWorkflowTemplates'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/workflow-templates/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['getWorkflowTemplate'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/api/health': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: operations['getHealth'];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    Id: string;
    IdParams: {
      id: components['schemas']['Id'];
    };
    /** @enum {string} */
    Side: 'before' | 'after';
    /** @enum {string} */
    PositionScope: 'attached-siblings' | 'workflow' | 'none';
    ReindexedPosition: {
      id: components['schemas']['Id'];
      position: number;
    };
    Error: {
      error: string;
    };
    ReorderEntry: {
      id: components['schemas']['Id'];
      position: number;
    } & {
      [key: string]: unknown;
    };
    Reordered: {
      /** @constant */
      success: true;
    };
    Success: {
      /** @constant */
      success: true;
    };
    MissingIdsError: {
      error: string;
      missingIds?: components['schemas']['Id'][];
    };
    ItemMoveFields: {
      parentId?: components['schemas']['Id'] | null;
      isAttached?: boolean;
      workphaseId?: components['schemas']['Id'] | null;
      status?: components['schemas']['ItemStatus'];
      trackingMode?: components['schemas']['TrackingMode'];
      /** @description The item to place this one beside. Left out or null, it names none: a side alone places the item at the start or end of its whole order. */
      anchorId?: components['schemas']['Id'] | null;
      /** @description before or after: which side of the anchor, or with no anchor, the start or end of the item's whole order. Required with an anchor. Left out or null, it names none. */
      side?: components['schemas']['Side'] | null;
      position?: unknown;
    } & {
      [key: string]: unknown;
    };
    ItemMove: components['schemas']['ItemMoveFields'] &
      (
        | ({
            workphaseId: unknown;
          } & {
            [key: string]: unknown;
          })
        | ({
            parentId: unknown;
          } & {
            [key: string]: unknown;
          })
        | ({
            isAttached: unknown;
          } & {
            [key: string]: unknown;
          })
        | ({
            status: unknown;
          } & {
            [key: string]: unknown;
          })
        | ({
            trackingMode: unknown;
          } & {
            [key: string]: unknown;
          })
        | ({
            anchorId:
              | string
              | number
              | boolean
              | unknown[]
              | {
                  [key: string]: unknown;
                };
          } & {
            [key: string]: unknown;
          })
        | ({
            side:
              | string
              | number
              | boolean
              | unknown[]
              | {
                  [key: string]: unknown;
                };
          } & {
            [key: string]: unknown;
          })
      ) &
      (
        | ({
            anchorId?: null;
          } & {
            [key: string]: unknown;
          })
        | ({
            anchorId: unknown;
            side: components['schemas']['Side'];
          } & {
            [key: string]: unknown;
          })
      );
    ItemCreate: {
      /** @description Required: a missing or empty title is refused. A string. */
      title: string;
      /** @description A string or null; an empty one is stored as null. */
      description?: string | null;
      /** @description A string or null; an empty one is stored as null. */
      assigneeType?: string | null;
      type?: components['schemas']['Id'] | null;
      parentId?: components['schemas']['Id'] | null;
      projectId?: components['schemas']['Id'] | null;
      agentId?: components['schemas']['Id'] | null;
      workphaseId?: components['schemas']['Id'] | null;
      /** @description Left out, the create is Backlog, or Active when it names a workphase (wiki item-status §4.1). */
      status?: components['schemas']['ItemStatus'];
      /** @description A boolean. Left out, a child is attached (wiki item-attachment §14). True attaches a child; without a parent it is refused. */
      isAttached?: boolean;
      /** @description quick or workflow: the saved Tracking choice. Left out, the item is saved as Workflow when its project owns or inherits a workflow with a workphase, and as Quick otherwise, with no project included (wiki item-status §2.2). Quick with a workphase is refused, and so is workflow where no workflow with a workphase can track the item (wiki item-status §3.4). */
      trackingMode?: components['schemas']['TrackingMode'];
      /** @description The item to place this one beside. Left out or null, it names none: a side alone places the item at the start or end of its whole order. */
      anchorId?: components['schemas']['Id'] | null;
      /** @description before or after: which side of the anchor, or with no anchor, the start or end of the item's whole order. Required with an anchor. Left out or null, it names none. */
      side?: components['schemas']['Side'] | null;
    } & {
      [key: string]: unknown;
    };
    ItemUpdate: {
      /** @description A string. When present, an empty title is refused. */
      title?: string;
      /** @description A string or null. */
      description?: string | null;
      /** @description A string or null. */
      assigneeType?: string | null;
      agentId?: components['schemas']['Id'] | null;
      parentId?: components['schemas']['Id'] | null;
      isAttached?: boolean;
      workphaseId?: components['schemas']['Id'] | null;
      status?: components['schemas']['ItemStatus'];
      trackingMode?: components['schemas']['TrackingMode'];
    } & {
      [key: string]: unknown;
    };
    CommentCreate: {
      /** @description Required: a string with something in it. Whitespace alone is refused. */
      content: string;
    } & {
      [key: string]: unknown;
    };
    CommentCreated: {
      /** @constant */
      success: true;
    };
    /** @enum {string} */
    ItemStatus: 'backlog' | 'active' | 'done';
    /** @enum {string} */
    TrackingMode: 'quick' | 'workflow';
    Item: {
      id: components['schemas']['Id'];
      type: components['schemas']['Id'] | null;
      parentId: components['schemas']['Id'] | null;
      projectId: components['schemas']['Id'] | null;
      workphaseId: components['schemas']['Id'] | null;
      title: string;
      description: string | null;
      position: number | null;
      isAttached: number;
      status: components['schemas']['ItemStatus'];
      trackingMode: components['schemas']['TrackingMode'];
      effectiveStatus: components['schemas']['ItemStatus'];
      assigneeType: string | null;
      agentId: components['schemas']['Id'] | null;
      createdAt: number;
      updatedAt: number;
      completedAt: number | null;
      positionScope: components['schemas']['PositionScope'];
    };
    ItemChild: {
      id: components['schemas']['Id'];
      type: components['schemas']['Id'] | null;
      parentId: components['schemas']['Id'] | null;
      projectId: components['schemas']['Id'] | null;
      workphaseId: components['schemas']['Id'] | null;
      title: string;
      description: string | null;
      position: number | null;
      isAttached: number;
      status: components['schemas']['ItemStatus'];
      trackingMode: components['schemas']['TrackingMode'];
      effectiveStatus: components['schemas']['ItemStatus'];
      assigneeType: string | null;
      agentId: components['schemas']['Id'] | null;
      createdAt: number;
      updatedAt: number;
      completedAt: number | null;
      positionScope: components['schemas']['PositionScope'];
      depth: number;
    };
    ItemDetail: {
      id: components['schemas']['Id'];
      type: components['schemas']['Id'] | null;
      parentId: components['schemas']['Id'] | null;
      projectId: components['schemas']['Id'] | null;
      workphaseId: components['schemas']['Id'] | null;
      title: string;
      description: string | null;
      position: number | null;
      isAttached: number;
      status: components['schemas']['ItemStatus'];
      trackingMode: components['schemas']['TrackingMode'];
      effectiveStatus: components['schemas']['ItemStatus'];
      assigneeType: string | null;
      agentId: components['schemas']['Id'] | null;
      createdAt: number;
      updatedAt: number;
      completedAt: number | null;
      positionScope: components['schemas']['PositionScope'];
      depth: number;
      effectiveWorkflowId: components['schemas']['Id'] | null;
      children: components['schemas']['ItemChild'][];
      activity: components['schemas']['Activity'][];
    };
    ItemWrite: {
      id: components['schemas']['Id'];
      type: components['schemas']['Id'] | null;
      parentId: components['schemas']['Id'] | null;
      projectId: components['schemas']['Id'] | null;
      workphaseId: components['schemas']['Id'] | null;
      title: string;
      description: string | null;
      position: number | null;
      isAttached: number;
      status: components['schemas']['ItemStatus'];
      trackingMode: components['schemas']['TrackingMode'];
      effectiveStatus: components['schemas']['ItemStatus'];
      assigneeType: string | null;
      agentId: components['schemas']['Id'] | null;
      createdAt: number;
      updatedAt: number;
      completedAt: number | null;
      positionScope: components['schemas']['PositionScope'];
      reindexed?: components['schemas']['ReindexedPosition'][];
    };
    Activity: {
      id: components['schemas']['Id'];
      itemId: components['schemas']['Id'];
      type: string;
      content: string;
      metadata: string | null;
      createdAt: number;
    };
    ProjectMoveFields: {
      parentId?: components['schemas']['Id'] | null;
      /** @description The sibling to place this project beside. Left out or null, it names none: a side alone places the project first or last among its siblings. */
      anchorId?: components['schemas']['Id'] | null;
      /** @description before or after: which side of the anchor, or with no anchor, first or last among the siblings. Required with an anchor. Left out or null, it names none. */
      side?: components['schemas']['Side'] | null;
      position?: unknown;
    } & {
      [key: string]: unknown;
    };
    ProjectMove: components['schemas']['ProjectMoveFields'] &
      (
        | ({
            parentId: unknown;
          } & {
            [key: string]: unknown;
          })
        | ({
            anchorId:
              | string
              | number
              | boolean
              | unknown[]
              | {
                  [key: string]: unknown;
                };
          } & {
            [key: string]: unknown;
          })
        | ({
            side:
              | string
              | number
              | boolean
              | unknown[]
              | {
                  [key: string]: unknown;
                };
          } & {
            [key: string]: unknown;
          })
      ) &
      (
        | ({
            anchorId?: null;
          } & {
            [key: string]: unknown;
          })
        | ({
            anchorId: unknown;
            side: components['schemas']['Side'];
          } & {
            [key: string]: unknown;
          })
      );
    ProjectCreate: {
      name: string;
      /** @description A string or null; an empty one is stored as null. */
      description?: string | null;
      parentId?: components['schemas']['Id'] | null;
      /** @description The sibling to place this project beside. Left out or null, it names none: a side alone places the project first or last among its siblings. */
      anchorId?: components['schemas']['Id'] | null;
      /** @description before or after: which side of the anchor, or with no anchor, first or last among the siblings. Required with an anchor. Left out or null, it names none. */
      side?: components['schemas']['Side'] | null;
    } & {
      [key: string]: unknown;
    };
    ProjectUpdate: {
      name?: string;
      /** @description A string or null. */
      description?: string | null;
      parentId?: components['schemas']['Id'] | null;
    } & {
      [key: string]: unknown;
    };
    Project: {
      id: components['schemas']['Id'];
      parentId: components['schemas']['Id'] | null;
      name: string;
      description: string | null;
      position: number | null;
      createdAt: number;
      updatedAt: number;
    };
    ProjectList: components['schemas']['Project'][];
    ProjectDetail: {
      id: components['schemas']['Id'];
      parentId: components['schemas']['Id'] | null;
      name: string;
      description: string | null;
      position: number | null;
      createdAt: number;
      updatedAt: number;
      workflows: components['schemas']['Workflow'][];
    };
    ProjectDepthCap: {
      projectDepthCap: number;
    };
    ProjectWrite: {
      id: components['schemas']['Id'];
      parentId: components['schemas']['Id'] | null;
      name: string;
      description: string | null;
      position: number | null;
      createdAt: number;
      updatedAt: number;
      reindexed?: components['schemas']['ReindexedPosition'][];
    };
    WorkflowProjectFilter: string | string[];
    WorkflowQuery: {
      projectId?: components['schemas']['WorkflowProjectFilter'];
    } & {
      [key: string]: unknown;
    };
    WorkflowCreate: {
      /** @description Required: a missing or empty name is refused. A string. */
      name: string;
      /** @description A string or null; an empty one is stored as null. */
      description?: string | null;
      /** @description Required: an existing project that owns no workflow yet. */
      projectId: components['schemas']['Id'];
      /** @description A template whose workphases the workflow starts with; null names none. */
      templateId?: components['schemas']['Id'] | null;
      /** @description A workflow whose workphases the workflow starts with; null names none. Naming a template as well is refused. */
      sourceWorkflowId?: components['schemas']['Id'] | null;
    } & {
      [key: string]: unknown;
    };
    WorkflowUpdate: {
      /** @description A string; an empty one is stored. */
      name?: string;
      /** @description A string or null. */
      description?: string | null;
    } & {
      [key: string]: unknown;
    };
    Workflow: {
      id: components['schemas']['Id'];
      projectId: components['schemas']['Id'] | null;
      name: string;
      description: string | null;
      createdAt: number;
      updatedAt: number;
    };
    WorkflowList: components['schemas']['Workflow'][];
    WorkflowCreated: {
      id: components['schemas']['Id'];
      projectId: components['schemas']['Id'] | null;
      name: string;
      description: string | null;
      createdAt: number;
      updatedAt: number;
      workphases: components['schemas']['Workphase'][];
    };
    WorkflowDetail: {
      id: components['schemas']['Id'];
      projectId: components['schemas']['Id'] | null;
      name: string;
      description: string | null;
      createdAt: number;
      updatedAt: number;
      workphases: components['schemas']['Workphase'][];
    };
    WorkflowItemList: components['schemas']['ItemChild'][];
    WorkphaseCreate: {
      /** @description Required: an existing workflow. */
      workflowId: components['schemas']['Id'];
      /** @description Required: a missing or empty name is refused. A string. */
      name: string;
      /** @description A boolean. Left out, it is off. */
      triggersNotification?: boolean;
    } & {
      [key: string]: unknown;
    };
    WorkphaseUpdate: {
      /** @description A string; an empty one is stored. */
      name?: string;
      /** @description A boolean. */
      triggersNotification?: boolean;
    } & {
      [key: string]: unknown;
    };
    WorkphaseReorder: {
      /** @description Each workphase and the position it takes. */
      workphaseOrders: components['schemas']['ReorderEntry'][];
    } & {
      [key: string]: unknown;
    };
    Workphase: {
      id: components['schemas']['Id'];
      workflowId: components['schemas']['Id'];
      name: string;
      position: number;
      triggersNotification: number;
      createdAt: number;
    };
    WorkphaseDeleteReport: {
      shrunkColumns: components['schemas']['ColumnRow'][];
      deletedColumns: components['schemas']['ColumnRow'][];
    };
    /** @enum {string} */
    ColumnDisplayMode: 'merged' | 'expanded';
    ColumnCreate: {
      /** @description Required: an existing board. */
      boardId: components['schemas']['Id'];
      /** @description Required: a workphase of the board's workflow. */
      startWorkphaseId: components['schemas']['Id'];
      /** @description Required: a workphase of the board's workflow, not before the start. */
      endWorkphaseId: components['schemas']['Id'];
      /** @description A string: 'expanded' for an expanded column; anything else is merged. */
      displayMode?: string;
      /** @description A string or null; an empty one is stored as null. */
      name?: string | null;
    } & {
      [key: string]: unknown;
    };
    ColumnUpdate: {
      /** @description A workphase of the board's workflow. */
      startWorkphaseId?: components['schemas']['Id'];
      /** @description A workphase of the board's workflow. */
      endWorkphaseId?: components['schemas']['Id'];
      /** @description A string: 'expanded' or 'merged'; anything else keeps the mode. */
      displayMode?: string;
      /** @description A string or null; an empty one is stored as it is. */
      name?: string | null;
    } & {
      [key: string]: unknown;
    };
    ColumnReorder: {
      /** @description Each column and the position it takes. */
      columnOrders: components['schemas']['ReorderEntry'][];
    } & {
      [key: string]: unknown;
    };
    ColumnRow: {
      id: components['schemas']['Id'];
      boardId: components['schemas']['Id'];
      name: string | null;
      startWorkphaseId: components['schemas']['Id'];
      endWorkphaseId: components['schemas']['Id'];
      displayMode: components['schemas']['ColumnDisplayMode'];
      position: number;
      createdAt: number;
    };
    ColumnRangeError: {
      error: string;
      conflictingColumnId?: components['schemas']['Id'];
    };
    BoardWorkflowFilter: string | string[];
    BoardQuery: {
      workflowId?: components['schemas']['BoardWorkflowFilter'];
    } & {
      [key: string]: unknown;
    };
    BoardCreate: {
      /** @description Required: an existing workflow. */
      workflowId: components['schemas']['Id'];
      /** @description Required: a missing or empty name is refused. A string. */
      name: string;
    } & {
      [key: string]: unknown;
    };
    BoardUpdate: {
      /** @description A string; an empty one is stored. */
      name?: string;
      /** @description A boolean. Left out keeps it. */
      showAttachedChildren?: boolean;
    } & {
      [key: string]: unknown;
    };
    Board: {
      id: components['schemas']['Id'];
      workflowId: components['schemas']['Id'];
      name: string;
      position: number;
      showAttachedChildren: number;
      createdAt: number;
      updatedAt: number;
    };
    BoardList: components['schemas']['Board'][];
    ColumnSubRow: {
      workphase: components['schemas']['Workphase'];
      items: components['schemas']['Item'][];
    };
    ResolvedColumn: {
      id: components['schemas']['Id'];
      boardId: components['schemas']['Id'];
      name: string | null;
      startWorkphaseId: components['schemas']['Id'];
      endWorkphaseId: components['schemas']['Id'];
      displayMode: components['schemas']['ColumnDisplayMode'];
      position: number;
      createdAt: number;
      displayName: string;
      broken: boolean;
      entryWorkphaseId: components['schemas']['Id'];
      subRows: components['schemas']['ColumnSubRow'][];
    };
    BoardUnsorted: {
      uncovered: components['schemas']['ColumnSubRow'][];
      invalidItems: components['schemas']['Item'][];
      noWorkphaseItems: components['schemas']['Item'][];
      needsAttention: boolean;
    };
    BoardDetail: {
      id: components['schemas']['Id'];
      workflowId: components['schemas']['Id'];
      name: string;
      position: number;
      showAttachedChildren: number;
      createdAt: number;
      updatedAt: number;
      columns: components['schemas']['ResolvedColumn'][];
      unsorted: components['schemas']['BoardUnsorted'];
      backlog: components['schemas']['Item'][];
      done: components['schemas']['Item'][];
      attached: components['schemas']['Item'][];
      itemDepthCap: number;
    };
    AgentCreate: {
      /** @description Required: a missing or empty name is refused. A string. */
      name: string;
      /** @description Required: a missing or empty project is refused. A string. */
      claudeProjectId: string;
      /**
       * @description Required: chat, code or cowork.
       * @enum {string}
       */
      surface: 'chat' | 'code' | 'cowork';
      /** @description A string or null; an empty one is stored as null. */
      repoPath?: string | null;
      /** @description A string or null; an empty one is stored as null. */
      notes?: string | null;
    } & {
      [key: string]: unknown;
    };
    AgentUpdate: {
      /** @description A string; an empty one is stored. */
      name?: string;
      /** @description A string; an empty one is stored. */
      claudeProjectId?: string;
      /**
       * @description Chat, code or cowork; an empty one is stored.
       * @enum {string}
       */
      surface?: 'chat' | 'code' | 'cowork';
      /** @description A string or null; an empty one is stored as null. Null clears it. */
      repoPath?: string | null;
      /** @description A string or null; an empty one is stored as null. Null clears it. */
      notes?: string | null;
    } & {
      [key: string]: unknown;
    };
    Agent: {
      id: components['schemas']['Id'];
      name: string;
      notes: string | null;
      claudeProjectId: string;
      surface: string;
      repoPath: string | null;
      createdAt: number;
      updatedAt: number;
    };
    AgentList: components['schemas']['Agent'][];
    AttachmentCreate: {
      /** @description Required: a missing or empty type is refused. A string; any is stored, though the UI offers four. */
      type: string;
      /** @description Required: a missing or empty label is refused. A string. */
      label: string;
      /** @description A string or null; an empty one is stored as null. */
      externalUrl?: string | null;
      /** @description A string or null; an empty one is stored as null. */
      filePath?: string | null;
      /** @description Any JSON value. A falsy one (null, false, 0 or "") is stored as null, anything else as its JSON text. */
      metadata?: unknown;
    } & {
      [key: string]: unknown;
    };
    Attachment: {
      id: components['schemas']['Id'];
      itemId: components['schemas']['Id'];
      type: string;
      label: string;
      externalUrl: string | null;
      filePath: string | null;
      metadata: string | null;
      createdAt: number;
    };
    AttachmentList: components['schemas']['Attachment'][];
    ItemTypeCreate: {
      /** @description Required: a missing, empty or blank name is refused. A string. */
      name: string;
      /** @description A string or null; left out is null. */
      color?: string | null;
    } & {
      [key: string]: unknown;
    };
    ItemTypeUpdate: {
      /** @description A string with something in it. */
      name?: string;
      /** @description A string or null; null clears it. */
      color?: string | null;
    } & {
      [key: string]: unknown;
    };
    ItemType: {
      id: components['schemas']['Id'];
      name: string;
      color: string | null;
      createdAt: number;
    };
    ItemTypeList: components['schemas']['ItemType'][];
    LabelCreate: {
      /** @description Required: a missing or empty name is refused. A string. */
      name: string;
      /** @description Required: a missing or empty color is refused. A string. */
      color: string;
    } & {
      [key: string]: unknown;
    };
    LabelAssign: {
      /** @description Required: an existing label. A missing or empty one is refused. */
      labelId: components['schemas']['Id'];
    } & {
      [key: string]: unknown;
    };
    Label: {
      id: components['schemas']['Id'];
      name: string;
      color: string;
      createdAt: number;
    };
    LabelList: components['schemas']['Label'][];
    Notification: {
      id: components['schemas']['Id'];
      itemId: components['schemas']['Id'] | null;
      workflowId: components['schemas']['Id'] | null;
      message: string;
      type: string;
      isRead: number;
      createdAt: number;
    };
    NotificationList: components['schemas']['Notification'][];
    WorkflowTemplatePhase: {
      id: components['schemas']['Id'];
      templateId: components['schemas']['Id'];
      name: string;
      position: number;
      triggersNotification: number;
      createdAt: number;
    };
    WorkflowTemplate: {
      id: components['schemas']['Id'];
      name: string;
      description: string | null;
      createdAt: number;
      workphases: components['schemas']['WorkflowTemplatePhase'][];
    };
    WorkflowTemplateList: components['schemas']['WorkflowTemplate'][];
    Health: {
      /** @constant */
      status: 'ok';
      timestamp: number;
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
  getItem: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ItemDetail'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateItem: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ItemUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ItemWrite'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteItem: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The item and its descendants are deleted */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createItem: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ItemCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ItemWrite'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  moveItem: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ItemMove'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ItemWrite'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createItemComment: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['CommentCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['CommentCreated'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listProjects: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ProjectList'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createProject: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ProjectCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ProjectWrite'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  getProjectDepthCap: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ProjectDepthCap'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  getProject: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ProjectDetail'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateProject: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ProjectUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ProjectWrite'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteProject: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The project and its subtree are deleted */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  moveProject: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ProjectMove'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ProjectWrite'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listWorkflows: {
    parameters: {
      query?: {
        projectId?: components['schemas']['WorkflowProjectFilter'];
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['WorkflowList'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createWorkflow: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['WorkflowCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['WorkflowCreated'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  getWorkflow: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['WorkflowDetail'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateWorkflow: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['WorkflowUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Workflow'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteWorkflow: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The workflow, its boards, columns and workphases are deleted */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listWorkflowItems: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['WorkflowItemList'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createWorkphase: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['WorkphaseCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Workphase'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateWorkphase: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['WorkphaseUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Workphase'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteWorkphase: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The workphase is deleted, and columns were changed */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['WorkphaseDeleteReport'];
        };
      };
      /** @description The workphase is deleted, and no column changed */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  reorderWorkphases: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['WorkphaseReorder'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Reordered'];
        };
      };
      /** @description The body or its list is refused, or one or more workphases name no row, which it lists */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['MissingIdsError'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createColumn: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ColumnCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ColumnRow'];
        };
      };
      /** @description The range is refused, or a field is missing or mistyped */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ColumnRangeError'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateColumn: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ColumnUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ColumnRow'];
        };
      };
      /** @description The range is refused, or a field is missing or mistyped */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ColumnRangeError'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteColumn: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The column is deleted */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  reorderColumns: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ColumnReorder'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Reordered'];
        };
      };
      /** @description The body or its list is refused, or one or more columns name no row, which it lists */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['MissingIdsError'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listBoards: {
    parameters: {
      query?: {
        workflowId?: components['schemas']['BoardWorkflowFilter'];
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['BoardList'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createBoard: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['BoardCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Board'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  getBoard: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['BoardDetail'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateBoard: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['BoardUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Board'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteBoard: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The board and its columns are deleted */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listAgents: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['AgentList'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createAgent: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['AgentCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Agent'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateAgent: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['AgentUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Agent'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteAgent: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The agent is deleted, and the items assigned to it are left unassigned */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listItemAttachments: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        itemId: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['AttachmentList'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createItemAttachment: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        itemId: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['AttachmentCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Attachment'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteAttachment: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The attachment is deleted */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listItemTypes: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ItemTypeList'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createItemType: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ItemTypeCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ItemType'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  updateItemType: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['ItemTypeUpdate'];
      };
    };
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ItemType'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteItemType: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The item type is deleted, and the items of that type are left with none */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listLabels: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['LabelList'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  createLabel: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['LabelCreate'];
      };
    };
    responses: {
      /** @description Existing success response */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Label'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  deleteLabel: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The label is deleted, and so are its assignments */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listItemLabels: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        itemId: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['LabelList'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  assignItemLabel: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        itemId: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['LabelAssign'];
      };
    };
    responses: {
      /** @description The label is assigned, or the item already had it */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Success'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description The body is over the server's size limit */
      413: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  unassignItemLabel: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        itemId: components['schemas']['Id'];
        labelId: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The label is unassigned, or the item lacked it */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listNotifications: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description The unread notifications, newest first */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['NotificationList'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  readAllNotifications: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Success'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  readNotification: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Success'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  listWorkflowTemplates: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['WorkflowTemplateList'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  getWorkflowTemplate: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        id: components['schemas']['Id'];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['WorkflowTemplate'];
        };
      };
      /** @description Existing error response */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
      /** @description Existing error response */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
  getHealth: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Existing success response */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Health'];
        };
      };
      /** @description Existing error response */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Error'];
        };
      };
    };
  };
}
