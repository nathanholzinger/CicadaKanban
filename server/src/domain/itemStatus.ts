// Database-free item status vocabulary shared by the table and HTTP schemas (wiki item-status §1).

export const itemStatuses = ['backlog', 'active', 'done'] as const;
export type ItemStatus = (typeof itemStatuses)[number];

// What an insert gets when it states no status (wiki item-status §4.1, its first row).
export const defaultItemStatus: ItemStatus = 'backlog';
