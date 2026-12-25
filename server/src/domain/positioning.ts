// Database-free position vocabulary shared by domain types and HTTP schemas.
// Position calculation and scope classification remain in their domain helpers.

export const sides = ['before', 'after'] as const;
export type Side = (typeof sides)[number];

// Where to place an item or a project, resolved against its resulting scope (wiki positioning §2): a
// side, beside the anchor when one is named, and at the start or end of the whole scope when none is. A
// named anchor always comes with its side. A move and a create each take one.
export type Placement = { anchorId?: string; side: Side } | { anchorId?: undefined; side?: undefined };

export const positionScopes = ['attached-siblings', 'workflow', 'none'] as const;
export type PositionScope = (typeof positionScopes)[number];
