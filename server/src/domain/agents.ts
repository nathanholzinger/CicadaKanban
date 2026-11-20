// Database-free agent vocabulary shared by HTTP schemas: the surfaces an agent runs on.

export const agentSurfaces = ['chat', 'code', 'cowork'] as const;
export type AgentSurface = (typeof agentSurfaces)[number];
