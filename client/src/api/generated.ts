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
    ItemMoveFields: {
      parentId?: components['schemas']['Id'] | null;
      isAttached?: boolean;
      workphaseId?: components['schemas']['Id'] | null;
      anchorId?: unknown;
      side?: unknown;
      position?: unknown;
      scopeWorkphaseIds?: unknown;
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
            anchorId: unknown;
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
            scopeWorkphaseIds: unknown[];
          } & {
            [key: string]: unknown;
          })
      ) &
      (
        | ({
            anchorId?: unknown;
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
      title: unknown;
      /** @description A string; an empty one is stored as null. */
      description?: unknown;
      /** @description A string; an empty one is stored as null. */
      assigneeType?: unknown;
      type?: components['schemas']['Id'] | null;
      parentId?: components['schemas']['Id'] | null;
      projectId?: components['schemas']['Id'] | null;
      agentId?: components['schemas']['Id'] | null;
      workphaseId?: components['schemas']['Id'] | null;
      /** @description A boolean. Any truthy value attaches a child; without a parent a truthy value is refused. */
      isAttached?: unknown;
    } & {
      [key: string]: unknown;
    };
    ItemUpdate: {
      /** @description A string. When present, an empty title is refused. */
      title?: unknown;
      /** @description A string or null. */
      description?: unknown;
      /** @description A string or null. */
      assigneeType?: unknown;
      agentId?: components['schemas']['Id'] | null;
      parentId?: components['schemas']['Id'] | null;
      isAttached?: boolean;
    } & {
      [key: string]: unknown;
    };
    CommentCreate: {
      /** @description Required: a string with something in it. Whitespace alone is refused. */
      content: unknown;
    } & {
      [key: string]: unknown;
    };
    CommentCreated: {
      /** @constant */
      success: true;
    };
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
      assigneeType: string | null;
      agentId: components['schemas']['Id'] | null;
      createdAt: number;
      updatedAt: number;
      completedAt: number | null;
      positionScope: components['schemas']['PositionScope'];
      depth: number;
      workflowId: components['schemas']['Id'] | null;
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
      prevId?: components['schemas']['Id'] | null;
      nextId?: components['schemas']['Id'] | null;
      position?: unknown;
    } & {
      [key: string]: unknown;
    };
    ProjectMove: components['schemas']['ProjectMoveFields'] | unknown[];
    ProjectCreate: {
      name: string;
      /** @description A string; an empty one is stored as null. */
      description?: unknown;
      parentId?: components['schemas']['Id'] | null;
    } & {
      [key: string]: unknown;
    };
    ProjectUpdate: {
      name?: string;
      /** @description A string or null. */
      description?: unknown;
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
      name: unknown;
      /** @description A string; an empty one is stored as null. */
      description?: unknown;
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
      /** @description A string. Null keeps the name; an empty one is stored. */
      name?: unknown;
      /** @description A string or null. */
      description?: unknown;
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
      items: components['schemas']['ItemChild'][];
    };
    Workphase: {
      id: components['schemas']['Id'];
      workflowId: components['schemas']['Id'];
      name: string;
      position: number;
      triggersNotification: number;
      isTerminal: number;
      createdAt: number;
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
}
