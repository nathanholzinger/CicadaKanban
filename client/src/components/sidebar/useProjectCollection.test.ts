// The collection's answer handling, over the hook itself: a write's answer that lands after a delete, and
// one that lands after a newer write of another project, and a read of the tree that lands after a write's
// answer. The API is held so each test settles the answers in the order it names.

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { Project } from '../../types';
import { createProject, deleteProject, fetchProjects, moveProject, updateProject } from '../../api/projects';
import { makeProject } from '../../test/projectFixture';
import { useProjectCollection } from './useProjectCollection';

vi.mock('../../api/projects');

function held<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const treeOf = (...rows: Array<[id: string, parentId: string | null, position: number]>) =>
  rows.map(([id, parentId, position]) => makeProject(id, { parentId, position }));

// The ids of a parent's children in the order the sidebar draws them.
const childIds = (rows: Project[], parentId: string | null) =>
  rows
    .filter(p => p.parentId === parentId)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map(p => p.id);

// The hook on a tree, with every list of projects it rendered kept in `seen`.
async function openCollection(tree: Project[]) {
  vi.mocked(fetchProjects).mockResolvedValue(tree);
  const onParentOpened = vi.fn<(id: string) => void>();
  const seen: Project[][] = [];
  const hook = renderHook(() => {
    const collection = useProjectCollection(onParentOpened);
    seen.push(collection.projects);
    return collection;
  });
  await waitFor(() => expect(hook.result.current.loaded).toBe(true));
  const projects = () => hook.result.current.projects;
  const find = (id: string) => projects().find(p => p.id === id);
  const childrenOf = (parentId: string | null) => childIds(projects(), parentId);
  return { hook, seen, projects, find, childrenOf, onParentOpened };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('TREE-9.4: earlier write answers cannot restore a deleted project or place another under it', () => {
  // P with the child C, an unrelated Q, and X, which is unrelated to P until the last scenario moves it in.
  const TREE = () => treeOf(['P', null, 1], ['C', 'P', 1], ['Q', null, 2], ['X', null, 3]);

  // Each scenario sends one write whose answer is held, and names the answer the server gave.
  const scenarios: Array<{
    name: string;
    send: (c: Awaited<ReturnType<typeof openCollection>>['hook']['result']['current']) => void;
    answer: Project;
  }> = [
    {
      name: 'a rename of P',
      send: c => void c.update('P', { name: 'Renamed' }),
      answer: makeProject('P', { name: 'Renamed', position: 1 }),
    },
    {
      name: 'a move of P',
      send: c => void c.reorder('P', { parentId: 'Q' }),
      answer: makeProject('P', { parentId: 'Q', position: 1 }),
    },
    {
      name: 'an edit of C',
      send: c => void c.update('C', { name: 'Renamed' }),
      answer: makeProject('C', { name: 'Renamed', parentId: 'P', position: 1 }),
    },
    {
      name: 'a move of C that leaves it in P’s subtree',
      send: c => void c.reorder('C', { parentId: 'P' }),
      answer: makeProject('C', { parentId: 'P', position: 2 }),
    },
    {
      name: 'a create of N under P',
      send: c => void c.create({ name: 'N', parentId: 'P' }),
      answer: makeProject('N', { parentId: 'P', position: 2 }),
    },
    {
      name: 'a move of the unrelated X under P',
      send: c => void c.reorder('X', { parentId: 'P', anchorId: 'C', side: 'after' }),
      answer: makeProject('X', { parentId: 'P', position: 2 }),
    },
    {
      name: 'a move of the unrelated X under C',
      send: c => void c.reorder('X', { parentId: 'C' }),
      answer: makeProject('X', { parentId: 'C', position: 1 }),
    },
  ];
  const sentWrites = () =>
    [createProject, updateProject, moveProject, deleteProject].map(api => vi.mocked(api).mock.calls.length);

  async function deleteP(collection: Awaited<ReturnType<typeof openCollection>>) {
    vi.mocked(deleteProject).mockResolvedValueOnce(undefined);
    vi.mocked(fetchProjects).mockResolvedValue(treeOf(['Q', null, 2], ['X', null, 3]));
    await act(async () => collection.hook.result.current.remove('P'));
    await waitFor(() => expect(collection.projects().map(p => p.id)).toEqual(['Q', 'X']));
  }

  it.each(scenarios)('$name, answered after P is deleted, brings back no row', async ({ send, answer }) => {
    const collection = await openCollection(TREE());
    const reply = held<Project>();
    for (const api of [updateProject, moveProject, createProject]) vi.mocked(api).mockReturnValueOnce(reply.promise);
    act(() => send(collection.hook.result.current));
    await deleteP(collection);
    const writesBefore = sentWrites();

    await act(async () => reply.resolve(answer));

    // P and its subtree are gone, nothing is shown under P, and Q is as it was.
    expect(collection.projects().map(p => p.id)).toEqual(['Q', 'X']);
    expect(collection.projects().some(p => p.parentId === 'P' || p.parentId === 'C')).toBe(false);
    expect(collection.find('Q')).toMatchObject({ parentId: null, position: 2, name: 'Q' });
    // The old answer sends no write of its own.
    expect(sentWrites()).toEqual(writesBefore);
  });

  it.each([
    ['in the order they were sent', ['P', 'C']],
    ['in the other order', ['C', 'P']],
  ] as const)('several such answers land %s: none brings a row back', async (_, order) => {
    const collection = await openCollection(TREE());
    const answers = {
      P: { reply: held<Project>(), written: makeProject('P', { name: 'Renamed', position: 1 }) },
      C: { reply: held<Project>(), written: makeProject('C', { name: 'Renamed', parentId: 'P', position: 1 }) },
    };
    vi.mocked(updateProject).mockReturnValueOnce(answers.P.reply.promise).mockReturnValueOnce(answers.C.reply.promise);
    act(() => void collection.hook.result.current.update('P', { name: 'Renamed' }));
    act(() => void collection.hook.result.current.update('C', { name: 'Renamed' }));
    await deleteP(collection);

    for (const id of order) await act(async () => answers[id].reply.resolve(answers[id].written));

    expect(collection.projects().map(p => p.id)).toEqual(['Q', 'X']);
  });

  it('opens no collapsed parent for the answer of a project created under a deleted one', async () => {
    const collection = await openCollection(TREE());
    const reply = held<Project>();
    vi.mocked(createProject).mockReturnValueOnce(reply.promise);
    act(() => void collection.hook.result.current.create({ name: 'N', parentId: 'P' }));
    await deleteP(collection);

    await act(async () => reply.resolve(makeProject('N', { parentId: 'P', position: 2 })));

    expect(collection.onParentOpened).not.toHaveBeenCalled();
  });
});

describe('TREE-4.13: a late response preserves positions already set by a newer saved write', () => {
  // P with the children X (1500) and Y (1600); Q with the child B (4); and R at the top level.
  const TREE = () =>
    treeOf(['P', null, 1], ['X', 'P', 1500], ['Y', 'P', 1600], ['Q', null, 2], ['B', 'Q', 4], ['R', null, 3]);
  // Saving R as P's last child renumbers P's children; then X is saved as Q's last child.
  const rAnswer = () => ({
    ...makeProject('R', { parentId: 'P', position: 3 }),
    reindexed: [
      { id: 'X', position: 1 },
      { id: 'Y', position: 2 },
      { id: 'R', position: 3 },
    ],
  });
  const xAnswer = () => makeProject('X', { parentId: 'Q', position: 5 });

  async function sendBoth() {
    const collection = await openCollection(TREE());
    const r = held<Project>();
    const x = held<Project>();
    vi.mocked(moveProject).mockReturnValueOnce(r.promise).mockReturnValueOnce(x.promise);
    act(() => void collection.hook.result.current.reorder('R', { parentId: 'P', anchorId: 'Y', side: 'after' }));
    act(() => void collection.hook.result.current.reorder('X', { parentId: 'Q', anchorId: 'B', side: 'after' }));
    return { ...collection, r, x };
  }

  function expectSettledTree(collection: Awaited<ReturnType<typeof sendBoth>>) {
    expect(collection.find('X')).toMatchObject({ parentId: 'Q', position: 5 });
    expect(collection.childrenOf('Q')).toEqual(['B', 'X']);
    expect(collection.childrenOf('P')).toEqual(['Y', 'R']);
    expect([collection.find('Y')?.position, collection.find('R')?.position]).toEqual([2, 3]);
  }

  it('keeps X under Q at 5 when R’s older answer lands last, and never draws X before B', async () => {
    const collection = await sendBoth();

    await act(async () => collection.x.resolve(xAnswer()));
    expect(collection.childrenOf('Q')).toEqual(['B', 'X']);
    await act(async () => collection.r.resolve(rAnswer()));

    expectSettledTree(collection);
    // No render that had X under Q put it before B.
    for (const projects of collection.seen) {
      const x = projects.find(p => p.id === 'X');
      const b = projects.find(p => p.id === 'B');
      if (x?.parentId === 'Q') expect(x.position ?? 0).toBeGreaterThan(b?.position ?? 0);
    }
  });

  it('ends with the same tree when the answers land in the order they were saved', async () => {
    const collection = await sendBoth();

    await act(async () => collection.r.resolve(rAnswer()));
    await act(async () => collection.x.resolve(xAnswer()));

    expectSettledTree(collection);
  });

  it('keeps a position a newer write set over the older answer’s own position for that row', async () => {
    // X and Y and Z at the top level. X is saved at 5 (the earlier answer); Y's later write reindexes X to 2.
    const collection = await openCollection(treeOf(['X', null, 1], ['Y', null, 998], ['Z', null, 999]));
    const x = held<Project>();
    const y = held<Project>();
    vi.mocked(moveProject).mockReturnValueOnce(x.promise).mockReturnValueOnce(y.promise);
    act(() => void collection.hook.result.current.reorder('X', { parentId: null, anchorId: 'Z', side: 'after' }));
    act(() => void collection.hook.result.current.reorder('Y', { parentId: null, anchorId: 'Z', side: 'after' }));

    await act(async () =>
      y.resolve({
        ...makeProject('Y', { position: 3 }),
        reindexed: [
          { id: 'X', position: 2 },
          { id: 'Y', position: 3 },
        ],
      } as Project),
    );
    await act(async () => x.resolve(makeProject('X', { position: 5, name: 'Saved' })));

    // X keeps 2; it takes what else its own answer said.
    expect(collection.find('X')).toMatchObject({ position: 2, name: 'Saved' });
  });
});

describe('TREE-4.14: an older tree read preserves a write already applied in the sidebar', () => {
  // The hook as React's StrictMode mounts it in development: the load effect runs twice, so there are two
  // reads. The first is held; the second is the one that exposes the sidebar.
  // `seen` holds every list the sidebar drew, one per render. A test marks the render that drew its write
  // (`drawnNow`) and, once the older read has landed, reads the renders from that mark on out of the live
  // array: a list that drew the old tree between the write and the end fails it, whatever came after.
  function watchRenders(reactStrictMode = false) {
    const seen: Project[][] = [];
    const hook = renderHook(
      () => {
        const collection = useProjectCollection(vi.fn());
        seen.push(collection.sidebarProjects);
        return collection;
      },
      { reactStrictMode },
    );
    const drawnNow = () => seen.length - 1;
    const drawnSince = (mark: number) => seen.slice(mark);
    return { hook, drawnNow, drawnSince };
  }

  async function openWithFirstReadHeld(tree: () => Project[]) {
    const first = held<Project[]>();
    vi.mocked(fetchProjects).mockReturnValueOnce(first.promise).mockResolvedValueOnce(tree());
    const { hook, drawnNow, drawnSince } = watchRenders(true);
    await waitFor(() => expect(hook.result.current.loaded).toBe(true));
    const find = (id: string) => hook.result.current.projects.find(p => p.id === id);
    return { hook, first, find, drawnNow, drawnSince };
  }

  // The tree with a read of it held, begun by a refused move, after the first load.
  async function openWithRefreshHeld(tree: () => Project[]) {
    vi.mocked(fetchProjects).mockResolvedValueOnce(tree());
    const { hook, drawnNow, drawnSince } = watchRenders();
    await waitFor(() => expect(hook.result.current.loaded).toBe(true));
    const refresh = held<Project[]>();
    vi.mocked(fetchProjects).mockReturnValueOnce(refresh.promise);
    vi.mocked(moveProject).mockRejectedValueOnce(new Error('refused'));
    await act(async () => hook.result.current.reorder('P', { parentId: null }));
    return { hook, refresh, drawnNow, drawnSince };
  }

  const renamedP = () => makeProject('P', { name: 'Renamed', position: 1 });
  const movedTree = () => treeOf(['P', null, 1], ['A', 'P', 1], ['B', 'P', 2], ['X', null, 2]);
  const xMovedAfterA = () => makeProject('X', { parentId: 'P', position: 1.5 });

  // What a render drew of the move: X once, under P, between A and B, and nowhere at the top level.
  function expectMoveDrawn(rendered: Project[]) {
    expect(childIds(rendered, 'P')).toEqual(['A', 'X', 'B']);
    expect(rendered.filter(p => p.id === 'X')).toHaveLength(1);
    expect(rendered.find(p => p.id === 'X')).toMatchObject({ parentId: 'P', position: 1.5 });
    expect(childIds(rendered, null)).toEqual(['P']);
  }

  it('keeps an edit’s name when the first read lands with the tree as it was', async () => {
    const tree = () => [makeProject('P', { name: 'Old', position: 1 }), makeProject('Q', { position: 2 })];
    const { hook, first, find, drawnNow, drawnSince } = await openWithFirstReadHeld(tree);
    vi.mocked(updateProject).mockResolvedValueOnce(renamedP());
    await act(async () => hook.result.current.update('P', { name: 'Renamed' }));
    expect(find('P')?.name).toBe('Renamed');
    const sinceTheEdit = drawnNow();

    await act(async () => first.resolve(tree()));

    expect(find('P')?.name).toBe('Renamed');
    expect(find('Q')).toMatchObject({ name: 'Q', parentId: null, position: 2 });
    // No render from the edit on drew the old name, or changed Q.
    for (const projects of drawnSince(sinceTheEdit)) {
      expect(projects.find(p => p.id === 'P')?.name).toBe('Renamed');
      expect(projects.find(p => p.id === 'Q')).toMatchObject({ name: 'Q', parentId: null, position: 2 });
    }
  });

  it('keeps a move’s parent and order when the first read lands with the tree as it was', async () => {
    const { hook, first, find, drawnNow, drawnSince } = await openWithFirstReadHeld(movedTree);
    vi.mocked(moveProject).mockResolvedValueOnce(xMovedAfterA());
    await act(async () => hook.result.current.reorder('X', { parentId: 'P', anchorId: 'A', side: 'after' }));
    const sinceTheMove = drawnNow();

    await act(async () => first.resolve(movedTree()));

    expectMoveDrawn(hook.result.current.projects);
    expect(find('X')?.parentId).toBe('P');
    // No render from the move on drew X anywhere else, or the children in another order.
    for (const rendered of drawnSince(sinceTheMove)) expectMoveDrawn(rendered);
  });

  describe('a later refresh holds to the same rule: its older read is dropped and the tree is read again', () => {
    it('after an edit', async () => {
      const { hook, refresh, drawnNow, drawnSince } = await openWithRefreshHeld(() => [
        makeProject('P', { name: 'Old', position: 1 }),
      ]);
      vi.mocked(updateProject).mockResolvedValueOnce(renamedP());
      await act(async () => hook.result.current.update('P', { name: 'Renamed' }));
      const sinceTheEdit = drawnNow();
      vi.mocked(fetchProjects).mockResolvedValueOnce([renamedP()]);

      await act(async () => refresh.resolve([makeProject('P', { name: 'Old', position: 1 })]));

      expect(fetchProjects).toHaveBeenCalledTimes(3);
      expect(hook.result.current.projects[0].name).toBe('Renamed');
      for (const projects of drawnSince(sinceTheEdit)) expect(projects[0].name).toBe('Renamed');
    });

    it('after a move', async () => {
      const { hook, refresh, drawnNow, drawnSince } = await openWithRefreshHeld(movedTree);
      vi.mocked(moveProject).mockResolvedValueOnce(xMovedAfterA());
      await act(async () => hook.result.current.reorder('X', { parentId: 'P', anchorId: 'A', side: 'after' }));
      const sinceTheMove = drawnNow();
      vi.mocked(fetchProjects).mockResolvedValueOnce([
        makeProject('P', { position: 1 }),
        makeProject('A', { parentId: 'P', position: 1 }),
        xMovedAfterA(),
        makeProject('B', { parentId: 'P', position: 2 }),
      ]);

      await act(async () => refresh.resolve(movedTree()));

      expect(fetchProjects).toHaveBeenCalledTimes(3);
      expectMoveDrawn(hook.result.current.projects);
      for (const rendered of drawnSince(sinceTheMove)) expectMoveDrawn(rendered);
    });
  });

  describe('the sidebar is loaded when the latest read is applied or has failed', () => {
    const open = () => {
      const first = held<Project[]>();
      const second = held<Project[]>();
      vi.mocked(fetchProjects).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
      const hook = renderHook(() => useProjectCollection(vi.fn()), { reactStrictMode: true });
      return { hook, first, second };
    };

    it('is not loaded by the first read, which the second superseded, landing', async () => {
      const { hook, first, second } = open();

      await act(async () => first.resolve(treeOf(['P', null, 1])));
      expect(hook.result.current.loaded).toBe(false);
      expect(hook.result.current.projects).toEqual([]);

      await act(async () => second.resolve(treeOf(['P', null, 1], ['Q', null, 2])));
      expect(hook.result.current.loaded).toBe(true);
      expect(hook.result.current.projects.map(p => p.id)).toEqual(['P', 'Q']);
    });

    it('is loaded when the latest read fails, with nothing in it', async () => {
      const { hook, first, second } = open();
      await act(async () => first.resolve(treeOf(['P', null, 1])));

      await act(async () => second.reject(new Error('down')));

      expect(hook.result.current.loaded).toBe(true);
      expect(hook.result.current.projects).toEqual([]);
    });

    it('is not loaded by the failure of a read the latest superseded', async () => {
      const { hook, first, second } = open();

      await act(async () => first.reject(new Error('down')));
      expect(hook.result.current.loaded).toBe(false);

      await act(async () => second.resolve(treeOf(['P', null, 1])));
      expect(hook.result.current.loaded).toBe(true);
    });
  });
});
