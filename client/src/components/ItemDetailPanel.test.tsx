import type { ComponentProps } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ItemDetail } from '../types';
import { makeItem } from '../test/itemFixture';
import { held } from '../test/heldPromise';
import { createItem, fetchItem, updateItem } from '../api/items';
import ItemDetailPanel from './ItemDetailPanel';

vi.mock('../api/items', () => ({ fetchItem: vi.fn(), updateItem: vi.fn(), createItem: vi.fn(), deleteItem: vi.fn() }));
vi.mock('../api/labels', () => ({
  fetchLabels: vi.fn().mockResolvedValue([]),
  fetchItemLabels: vi.fn().mockResolvedValue([]),
  addLabelToItem: vi.fn(),
  removeLabelFromItem: vi.fn(),
  createLabel: vi.fn(),
}));
vi.mock('../api/attachments', () => ({
  fetchAttachments: vi.fn().mockResolvedValue([]),
  createAttachment: vi.fn(),
  deleteAttachment: vi.fn(),
}));
vi.mock('../api/agents', () => ({
  fetchAgents: vi.fn().mockResolvedValue([
    {
      id: 'agent-1',
      name: 'Scribe',
      notes: null,
      claudeProjectId: 'cp-1',
      surface: 'chat',
      repoPath: null,
      createdAt: 0,
      updatedAt: 0,
    },
  ]),
}));

// X, open in the panel, with one attached child and a candidate parent P.
const detail: ItemDetail = {
  ...makeItem('X'),
  effectiveWorkflowId: 'wf',
  children: [makeItem('C', { parentId: 'X' })],
  activity: [],
};
const boardItems = [makeItem('X'), makeItem('P'), makeItem('C', { parentId: 'X' })];
// The board's items with X under T, and S, another root X can move under.
const UNDER_T = [makeItem('X', { parentId: 'T' }), makeItem('S'), makeItem('T')];

// What a write answers when a reindex fired: the written row and the pairs.
const reindexed = [
  { id: 'X', position: 1 },
  { id: 'Y', position: 2 },
];

// The Sheet open on X over the board's items, with handlers that do nothing; `overrides` replaces any prop.
function panelElement(overrides: Partial<ComponentProps<typeof ItemDetailPanel>> = {}) {
  return (
    <ItemDetailPanel
      itemId="X"
      items={boardItems}
      itemTypes={[]}
      itemDepthCap={12}
      onClose={() => {}}
      onUpdate={() => {}}
      onDelete={() => {}}
      onNavigate={() => {}}
      onChildCreated={() => {}}
      {...overrides}
    />
  );
}

function openPanel(shown: ItemDetail = detail, itemDepthCap = 12, items = boardItems) {
  const onUpdate = vi.fn();
  const onChildCreated = vi.fn();
  vi.mocked(fetchItem).mockResolvedValue(shown);
  render(panelElement({ items, itemDepthCap, onUpdate, onChildCreated }));
  return { onUpdate, onChildCreated };
}

// The Children header's add-child button, once the Sheet has drawn it. An open add-child form hides it, so it
// is waited for until the form closes.
async function addChildButton() {
  const children = (await screen.findByText(/^Children/)).parentElement!;
  return within(children).findByRole('button', { name: '+ Add' });
}

beforeEach(() => {
  vi.mocked(updateItem).mockReset();
  vi.mocked(createItem).mockReset();
});

// The disclosure reaches the board only if nothing on the way copies the row
// without its `reindexed` pairs, so each write path must hand on the whole response.
describe("TC-5a.1: the Sheet hands a write's whole response to the board", () => {
  it('from the parent picker', async () => {
    const response = { ...makeItem('X', { parentId: 'P' }), reindexed };
    vi.mocked(updateItem).mockResolvedValue(response);
    const { onUpdate } = openPanel();

    await userEvent.selectOptions(await screen.findByRole('combobox', { name: 'Parent item' }), 'P');

    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith(response));
  });

  it('from the agent picker', async () => {
    const response = { ...makeItem('X', { agentId: 'agent-1', assigneeType: 'agent' }), reindexed };
    vi.mocked(updateItem).mockResolvedValue(response);
    const { onUpdate } = openPanel();

    const agentPicker = (await screen.findByRole('option', { name: /Scribe/ })).closest('select')!;
    await userEvent.selectOptions(agentPicker, 'agent-1');

    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith(response));
  });

  it("from a child's attach toggle", async () => {
    const response = { ...makeItem('C', { parentId: 'X', isAttached: 0 }), reindexed };
    vi.mocked(updateItem).mockResolvedValue(response);
    const { onUpdate } = openPanel();

    await userEvent.click(await screen.findByRole('button', { name: 'Attached' }));

    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith(response));
  });

  it('from creating a child', async () => {
    const response = { ...makeItem('N', { parentId: 'X' }), reindexed };
    vi.mocked(createItem).mockResolvedValue(response);
    const { onChildCreated } = openPanel();

    await userEvent.click(await addChildButton());
    await userEvent.type(screen.getByPlaceholderText('Child title...'), 'New child');
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(onChildCreated).toHaveBeenCalledWith(response));
  });
});

// The Sheet's add-child control stops at the item depth cap: the API's depth counts a root as 0,
// so an item at depth CAP - 1 is at the cap and takes no child.
describe('the Sheet’s add-child control at the depth cap', () => {
  const CAP = 5;

  it('is offered for an item one level short of the cap', async () => {
    openPanel({ ...detail, depth: CAP - 2 }, CAP);

    const add = await addChildButton();
    expect(add).toBeEnabled();
    expect(add).not.toHaveAttribute('title');
  });

  it('ATT-10.7: shows disabled, saying why, for an item at the cap, and opens no form', async () => {
    openPanel({ ...detail, depth: CAP - 1 }, CAP);

    const add = await addChildButton();
    expect(add).toBeDisabled();
    expect(add).toHaveAttribute('title', `At the depth cap (${CAP} levels)`);
    await userEvent.click(add);
    expect(screen.queryByPlaceholderText('Child title...')).not.toBeInTheDocument();
  });

  // A write's answer carries no depth, so the Sheet reads the item again after a reparent.
  it('ATT-10.8: follows the item’s depth through a reparent up from the cap and back down to it, with the Sheet open', async () => {
    // T is one level short of the cap and S two, so X at the cap under T moves to CAP - 1 under S and back.
    openPanel({ ...detail, parentId: 'T', depth: CAP - 1 }, CAP, UNDER_T);
    const add = await addChildButton();
    expect(add).toBeDisabled();
    expect(add).toHaveAttribute('title', `At the depth cap (${CAP} levels)`);
    const parent = screen.getByRole('combobox', { name: 'Parent item' });

    // Under S the item is at CAP - 1: the control is enabled and starts a child create, which sends nothing yet.
    vi.mocked(updateItem).mockResolvedValue(makeItem('X', { parentId: 'S' }));
    vi.mocked(fetchItem).mockResolvedValue({ ...detail, parentId: 'S', depth: CAP - 2 });
    await userEvent.selectOptions(parent, 'S');
    await waitFor(() => expect(add).toBeEnabled());
    expect(add).not.toHaveAttribute('title');
    await userEvent.click(add);
    expect(screen.getByPlaceholderText('Child title...')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(createItem).not.toHaveBeenCalled();

    // Back under T it is at the cap again: disabled with the same reason, out of the tab order, and no create.
    vi.mocked(updateItem).mockResolvedValue(makeItem('X', { parentId: 'T' }));
    vi.mocked(fetchItem).mockResolvedValue({ ...detail, parentId: 'T', depth: CAP - 1 });
    await userEvent.selectOptions(parent, 'T');
    // The form's closing drew the control again.
    const again = await addChildButton();
    await waitFor(() => expect(again).toBeDisabled());
    expect(again).toHaveAttribute('title', `At the depth cap (${CAP} levels)`);
    again.focus();
    expect(again).not.toHaveFocus();
    await userEvent.click(again);
    expect(screen.queryByPlaceholderText('Child title...')).not.toBeInTheDocument();
    expect(createItem).not.toHaveBeenCalled();
  });

  // X at the cap under T goes under S and back under T. The read after the move under S is held, and the read
  // after the move back answers first. Resolving the held read afterwards lands the shallower depth last.
  async function reparentedUpAndBackWithTheFirstReadHeld() {
    const atCap = { ...detail, parentId: 'T', depth: CAP - 1 };
    openPanel(atCap, CAP, UNDER_T);
    expect(await addChildButton()).toBeDisabled();
    const parent = screen.getByRole('combobox', { name: 'Parent item' });
    vi.mocked(fetchItem).mockClear();

    const firstRead = held<ItemDetail>();
    vi.mocked(updateItem).mockResolvedValue(makeItem('X', { parentId: 'S' }));
    vi.mocked(fetchItem).mockReturnValueOnce(firstRead.promise);
    await userEvent.selectOptions(parent, 'S');
    await waitFor(() => expect(fetchItem).toHaveBeenCalledTimes(1));

    vi.mocked(updateItem).mockResolvedValue(makeItem('X', { parentId: 'T' }));
    vi.mocked(fetchItem).mockResolvedValueOnce(atCap);
    await userEvent.selectOptions(parent, 'T');
    await waitFor(() => expect(fetchItem).toHaveBeenCalledTimes(2));

    const answerShallowerRead = () => act(async () => firstRead.resolve({ ...detail, parentId: 'S', depth: CAP - 2 }));
    return { answerShallowerRead };
  }

  it('ATT-10.9: stays disabled at the cap when the read after the first reparent lands after the read after the second', async () => {
    const { answerShallowerRead } = await reparentedUpAndBackWithTheFirstReadHeld();

    // The second reparent's read has answered: still at the cap.
    const add = await addChildButton();
    expect(add).toBeDisabled();
    expect(add).toHaveAttribute('title', `At the depth cap (${CAP} levels)`);

    await answerShallowerRead();

    // The held read answers X under S, a level short of the cap; X is saved under T, at the cap.
    const after = await addChildButton();
    expect(after).toBeDisabled();
    expect(after).toHaveAttribute('title', `At the depth cap (${CAP} levels)`);
    after.focus();
    expect(after).not.toHaveFocus();
    await userEvent.click(after);
    expect(screen.queryByPlaceholderText('Child title...')).not.toBeInTheDocument();
    expect(createItem).not.toHaveBeenCalled();
  });

  it('ATT-10.9: ends the same when the two reads answer in the order they were sent', async () => {
    const atCap = { ...detail, parentId: 'T', depth: CAP - 1 };
    openPanel(atCap, CAP, UNDER_T);
    expect(await addChildButton()).toBeDisabled();
    const parent = screen.getByRole('combobox', { name: 'Parent item' });
    vi.mocked(fetchItem).mockClear();

    vi.mocked(updateItem).mockResolvedValue(makeItem('X', { parentId: 'S' }));
    vi.mocked(fetchItem).mockResolvedValueOnce({ ...detail, parentId: 'S', depth: CAP - 2 });
    await userEvent.selectOptions(parent, 'S');
    await waitFor(() => expect(fetchItem).toHaveBeenCalledTimes(1));
    vi.mocked(updateItem).mockResolvedValue(makeItem('X', { parentId: 'T' }));
    vi.mocked(fetchItem).mockResolvedValueOnce(atCap);
    await userEvent.selectOptions(parent, 'T');
    await waitFor(() => expect(fetchItem).toHaveBeenCalledTimes(2));

    const add = await addChildButton();
    await waitFor(() => expect(add).toBeDisabled());
    expect(add).toHaveAttribute('title', `At the depth cap (${CAP} levels)`);
    expect(createItem).not.toHaveBeenCalled();
  });

  // Outside the catalog: the depth pills draw from the same read, and ATT-10.9 does not assert their text.
  it('shows the current depth in the pills when an older read lands last', async () => {
    const { answerShallowerRead } = await reparentedUpAndBackWithTheFirstReadHeld();

    await answerShallowerRead();

    // The Sheet's own pill comes first, then its child's.
    const pills = screen.getAllByText(/^(TOP|SUB\d+)$/).map(pill => pill.textContent);
    expect(pills).toEqual([`SUB${CAP - 1}`, `SUB${CAP}`]);
  });

  it('reads the item again for a reparent only, not for another write to it', async () => {
    openPanel({ ...detail, parentId: 'P', isAttached: 1, depth: 1 }, CAP);
    const attached = await screen.findByRole('checkbox', { name: 'Attached' });
    vi.mocked(updateItem).mockResolvedValue(makeItem('X', { parentId: 'P', isAttached: 0 }));
    vi.mocked(fetchItem).mockClear();

    await userEvent.click(attached);

    await waitFor(() => expect(attached).not.toBeChecked());
    expect(fetchItem).not.toHaveBeenCalled();
  });
});

// Outside the catalog: the Sheet's page states no rules of its own. Null clears a description (wiki api-standards §2.2).
describe('the Sheet’s description', () => {
  it('sends null for an emptied description, and draws it empty', async () => {
    vi.mocked(updateItem).mockResolvedValueOnce(makeItem('X', { description: null }));
    const { onUpdate } = openPanel({ ...detail, description: 'Old text' });

    await userEvent.click(await screen.findByRole('button', { name: 'Old text' }));
    await userEvent.clear(screen.getByPlaceholderText('Add a description…'));
    await userEvent.tab();

    await waitFor(() => expect(onUpdate).toHaveBeenCalledOnce());
    expect(updateItem).toHaveBeenCalledExactlyOnceWith('X', { description: null });
    expect(screen.getByRole('button', { name: 'Click to add a description…' })).toBeInTheDocument();
    expect(screen.queryByText('Old text')).not.toBeInTheDocument();
  });
});

// Escape closes the Sheet whatever else is listening on the document. dnd-kit's pointer sensor keeps a
// keydown listener there for a moment after a press on a row, and its Escape sets state, so React
// re-renders, and runs the Sheet's effects, part-way through the keypress.
describe('the Sheet’s Escape', () => {
  const sheet = (onClose: () => void) => panelElement({ onClose });
  // A real keypress, outside `act`: what a listener does during it is all that flushes React.
  const pressEscape = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  beforeEach(() => {
    vi.mocked(fetchItem).mockResolvedValue(detail);
  });

  it('closes the Sheet', async () => {
    const onClose = vi.fn();
    render(sheet(onClose));
    await screen.findByRole('heading', { name: detail.title });

    pressEscape();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes it when a listener added to the document before its own re-renders it during the keypress', async () => {
    const closed: string[] = [];
    let duringKeypress = () => {};
    const earlier = () => duringKeypress();
    document.addEventListener('keydown', earlier);
    try {
      const { rerender } = render(sheet(() => closed.push('as first rendered')));
      await screen.findByRole('heading', { name: detail.title });
      duringKeypress = () => act(() => rerender(sheet(() => closed.push('as rendered during the keypress'))));

      pressEscape();

      expect(closed).toEqual(['as rendered during the keypress']);
    } finally {
      document.removeEventListener('keydown', earlier);
    }
  });

  it('leaves the Sheet open and ends a title edit instead', async () => {
    const onClose = vi.fn();
    render(sheet(onClose));
    await userEvent.click(await screen.findByRole('heading', { name: detail.title }));
    expect(screen.getByRole('textbox')).toHaveValue(detail.title);

    act(() => void pressEscape());

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: detail.title })).toBeInTheDocument();
  });
});

// The add-child form's Quick option sets the tracking the child has once it's detached (wiki item-attachment §14).
describe('the add-child form’s Quick option', () => {
  async function createChild(title: string, quick: boolean) {
    await userEvent.click(await addChildButton());
    const option = screen.getByRole('checkbox', { name: 'Quick' });
    expect(option).not.toBeChecked();
    if (quick) await userEvent.click(option);
    await userEvent.type(screen.getByPlaceholderText('Child title...'), title);
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
  }

  it('ATT-10.15: is off when the form opens, and saves the child as Quick only when it’s on', async () => {
    vi.mocked(createItem)
      .mockResolvedValueOnce(makeItem('N1', { parentId: 'X', trackingMode: 'quick' }))
      .mockResolvedValueOnce(makeItem('N2', { parentId: 'X' }));
    openPanel();

    await createChild('Quick child', true);
    await waitFor(() =>
      expect(createItem).toHaveBeenLastCalledWith({
        type: null,
        title: 'Quick child',
        parentId: 'X',
        projectId: 'p1',
        trackingMode: 'quick',
      }),
    );

    await createChild('Workflow child', false);
    await waitFor(() =>
      expect(createItem).toHaveBeenLastCalledWith({
        type: null,
        title: 'Workflow child',
        parentId: 'X',
        projectId: 'p1',
      }),
    );
  });
});

// The Tracking control: a Free item's saved choice, written alone (wiki item-status §4.7).
describe('the Tracking control', () => {
  const tracking = () => screen.findByRole('combobox', { name: 'Tracking' });

  it('STAT-11.8: is shown for a Free item', async () => {
    openPanel();
    expect(await tracking()).toBeInTheDocument();
  });

  it('STAT-11.8: is not shown for an Attached item', async () => {
    openPanel({ ...detail, ...makeItem('X', { parentId: 'P' }) });
    expect(await screen.findByRole('combobox', { name: 'Parent item' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Tracking' })).not.toBeInTheDocument();
  });

  it('STAT-11.6: shows the saved choice, and writes the item’s trackingMode alone, handing the answer to the board', async () => {
    const madeQuick = makeItem('X', { trackingMode: 'quick', workphaseId: null });
    vi.mocked(updateItem).mockResolvedValueOnce(madeQuick);
    const { onUpdate } = openPanel();
    expect(await tracking()).toHaveValue('workflow');

    await userEvent.selectOptions(await tracking(), 'quick');
    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith(madeQuick));
    expect(updateItem).toHaveBeenCalledExactlyOnceWith('X', { trackingMode: 'quick' });
    expect(await tracking()).toHaveValue('quick');

    const madeWorkflow = makeItem('X', { workphaseId: 'todo' });
    vi.mocked(updateItem).mockResolvedValueOnce(madeWorkflow);
    await userEvent.selectOptions(await tracking(), 'workflow');
    await waitFor(() => expect(onUpdate).toHaveBeenLastCalledWith(madeWorkflow));
    expect(updateItem).toHaveBeenLastCalledWith('X', { trackingMode: 'workflow' });
  });

  it('STAT-11.7: shows the API’s message for a refusal, and still shows the saved choice', async () => {
    const message = 'The message of the API’s refusal';
    vi.mocked(updateItem).mockRejectedValueOnce(new Error(message));
    const { onUpdate } = openPanel({ ...detail, trackingMode: 'quick' });

    await userEvent.selectOptions(await tracking(), 'workflow');

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(await tracking()).toHaveValue('quick');
    expect(onUpdate).not.toHaveBeenCalled();
  });
});
