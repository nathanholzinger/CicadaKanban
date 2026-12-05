// The window a board spec opens in. The board's Backlog and Done lists add two columns to every board, so a window of
// the default width scrolls a column or a list out of view, and a drag's edge scroll then moves what the spec measured.
// This one holds four columns, both lists and the sidebar clear of that scroll, and is tall enough that a column's
// Cards are all in view. A spec that needs another size, to scroll on purpose or to put something below the fold,
// keeps its own and says why.
export const BOARD_VIEWPORT = { width: 2500, height: 1100 };
