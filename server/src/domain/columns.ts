// Database-free column vocabulary shared by HTTP schemas. Range and coverage rules stay in
// `lib/columnRanges.ts`.

export const displayModes = ['merged', 'expanded'] as const;
export type DisplayMode = (typeof displayModes)[number];
