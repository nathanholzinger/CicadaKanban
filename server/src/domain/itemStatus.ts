// Database-free item status and Tracking vocabulary shared by the table and HTTP schemas (wiki item-status
// §1, §2.2).

export const itemStatuses = ['backlog', 'active', 'done'] as const;
export type ItemStatus = (typeof itemStatuses)[number];

// What an insert gets when it states no status (wiki item-status §4.1, its first row).
export const defaultItemStatus: ItemStatus = 'backlog';

// The later of two statuses, in the order Backlog, Active, Done: an Attached item reads as the later
// of its own status and its parent's effective one (wiki item-status §5).
export function laterStatus(a: ItemStatus, b: ItemStatus): ItemStatus {
  return itemStatuses.indexOf(a) >= itemStatuses.indexOf(b) ? a : b;
}

// An item's saved Tracking choice (wiki item-status §2.2). How it's tracked in effect is worked out from
// this, its attachment and its workflow, and never stored (`lib/itemWriteRules.ts::trackingInEffect`).
export const trackingModes = ['quick', 'workflow'] as const;
export type TrackingMode = (typeof trackingModes)[number];

// The table's column default, for a row inserted without the API. A create that names no tracking saves the
// choice its project gives it instead (`itemWriteRules.ts::createTrackingDefault`).
export const defaultTrackingMode: TrackingMode = 'workflow';
